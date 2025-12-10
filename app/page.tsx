"use client";

import { PreviewMessage } from "@/components/message";
import { getDesktopURL } from "@/lib/e2b/utils";
import { useScrollToBottom } from "@/lib/use-scroll-to-bottom";
import { useEffect, useState, useRef, useCallback } from "react";
import { Input } from "@/components/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { AISDKLogo } from "@/components/icons";
import { PromptSuggestions } from "@/components/prompt-suggestions";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { ABORTED } from "@/lib/utils";
import type { Message, MessagePart } from "@/lib/types";

export default function Chat() {
  const [desktopContainerRef, desktopEndRef] = useScrollToBottom();
  const [mobileContainerRef, mobileEndRef] = useScrollToBottom();

  const [isInitializing, setIsInitializing] = useState(true);
  const [streamUrl, setStreamUrl] = useState<string | null>(null);
  const [sandboxId, setSandboxId] = useState<string | null>(null);

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [status, setStatus] = useState<"ready" | "streaming">("ready");
  const abortRef = useRef<AbortController | null>(null);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setInput(e.target.value);
  }, []);

  const stopGeneration = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setStatus("ready");
  }, []);

  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim() || !sandboxId) return;

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      role: "user",
      content,
      parts: [{ type: "text", text: content }],
    };

    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setStatus("streaming");

    const abort = new AbortController();
    abortRef.current = abort;

    let currentTextMsgId: string | null = null;
    let displayedText = "";
    let typewriterQueue: string[] = [];
    let typewriterInterval: NodeJS.Timeout | null = null;

    const startTypewriter = () => {
      if (typewriterInterval) return;
      
      typewriterInterval = setInterval(() => {
        if (typewriterQueue.length === 0) {
          return;
        }
        
        const charsToAdd = typewriterQueue.splice(0, 3);
        displayedText += charsToAdd.join('');
        
        const msgId = currentTextMsgId;
        if (msgId) {
          setMessages(prev => prev.map(m => {
            if (m.id === msgId) {
              return {
                ...m,
                content: displayedText,
                parts: [{ type: "text", text: displayedText }],
              };
            }
            return m;
          }));
        }
      }, 15);
    };

    const stopTypewriter = () => {
      if (typewriterInterval) {
        clearInterval(typewriterInterval);
        typewriterInterval = null;
      }
    };

    const waitForTypewriterComplete = (): Promise<void> => {
      return new Promise((resolve) => {
        const checkComplete = () => {
          if (typewriterQueue.length === 0) {
            stopTypewriter();
            resolve();
          } else {
            setTimeout(checkComplete, 20);
          }
        };
        checkComplete();
      });
    };

    const showToolCall = async (ev: any) => {
      await waitForTypewriterComplete();
      currentTextMsgId = null;
      displayedText = "";
      
      const toolMsgId = `tool-${ev.toolCallId}`;
      const newToolMsg: Message = {
        id: toolMsgId,
        role: "assistant",
        content: "",
        parts: [{
          type: "tool-invocation" as const,
          toolInvocation: {
            toolName: ev.toolName,
            toolCallId: ev.toolCallId,
            state: "call" as const,
            args: ev.input,
          },
        }],
      };
      setMessages(prev => [...prev, newToolMsg]);
    };

    const showToolResult = (ev: any) => {
      const toolMsgId = `tool-${ev.toolCallId}`;
      setMessages(prev => prev.map(m => {
        if (m.id === toolMsgId) {
          return {
            ...m,
            parts: m.parts.map((p): MessagePart => {
              if (p.type === "tool-invocation" && p.toolInvocation && p.toolInvocation.toolCallId === ev.toolCallId) {
                const inv = p.toolInvocation;
                return {
                  type: "tool-invocation",
                  toolInvocation: {
                    toolName: inv.toolName,
                    toolCallId: inv.toolCallId,
                    args: inv.args,
                    state: "result",
                    result: ev.result,
                  },
                };
              }
              return p;
            }),
          };
        }
        return m;
      }));
    };

    try {
      const allMsgs = [...messages, userMsg].map(m => ({ role: m.role, content: m.content }));

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: allMsgs, sandboxId, requestId: `req-${Date.now()}` }),
        signal: abort.signal,
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const reader = res.body?.getReader();
      if (!reader) throw new Error("No reader");

      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (!line.trim()) continue;

          try {
            const ev = JSON.parse(line);

            if (ev.type === "text-delta") {
              if (!currentTextMsgId) {
                currentTextMsgId = `text-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
                displayedText = "";
                typewriterQueue = [];
                const newTextMsg: Message = {
                  id: currentTextMsgId,
                  role: "assistant",
                  content: "",
                  parts: [{ type: "text", text: "" }],
                };
                setMessages(prev => [...prev, newTextMsg]);
              }
              
              for (const char of ev.delta) {
                typewriterQueue.push(char);
              }
              startTypewriter();
            } else if (ev.type === "tool-input-available") {
              await showToolCall(ev);
            } else if (ev.type === "tool-result") {
              showToolResult(ev);
            }
          } catch {}
        }
      }

      await waitForTypewriterComplete();
    } catch (err: any) {
      if (err.name !== "AbortError") {
        console.error(err);
        toast.error("Wystąpił błąd", { description: "Spróbuj ponownie.", richColors: true, position: "top-center" });
      }
    } finally {
      stopTypewriter();
      setStatus("ready");
      abortRef.current = null;
    }
  }, [messages, sandboxId]);

  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  }, [input, sendMessage]);

  const append = useCallback(({ content }: { role: "user"; content: string }) => {
    sendMessage(content);
  }, [sendMessage]);

  const stop = () => {
    stopGeneration();
    setMessages(prev => {
      const lastMsg = prev.at(-1);
      if (lastMsg?.role === "assistant") {
        const lastPart = lastMsg.parts.at(-1);
        if (lastPart?.type === "tool-invocation" && lastPart.toolInvocation && lastPart.toolInvocation.state === "call") {
          const inv = lastPart.toolInvocation;
          return [
            ...prev.slice(0, -1),
            {
              ...lastMsg,
              parts: [{
                type: "tool-invocation" as const,
                toolInvocation: { ...inv, state: "result" as const, result: ABORTED },
              }],
            },
          ];
        }
      }
      return prev;
    });
  };

  const isLoading = status !== "ready";

  const refreshDesktop = async () => {
    try {
      setIsInitializing(true);
      const { streamUrl, id } = await getDesktopURL(sandboxId || undefined);
      setStreamUrl(streamUrl);
      setSandboxId(id);
    } catch (err) {
      console.error("Failed to refresh desktop:", err);
    } finally {
      setIsInitializing(false);
    }
  };

  useEffect(() => {
    if (!sandboxId) return;

    const killDesktop = () => {
      if (!sandboxId) return;
      navigator.sendBeacon(`/api/kill-desktop?sandboxId=${encodeURIComponent(sandboxId)}`);
    };

    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);

    if (isIOS || isSafari) {
      window.addEventListener("pagehide", killDesktop);
      return () => {
        window.removeEventListener("pagehide", killDesktop);
        killDesktop();
      };
    } else {
      window.addEventListener("beforeunload", killDesktop);
      return () => {
        window.removeEventListener("beforeunload", killDesktop);
        killDesktop();
      };
    }
  }, [sandboxId]);

  useEffect(() => {
    const init = async () => {
      try {
        setIsInitializing(true);
        const { streamUrl, id } = await getDesktopURL(sandboxId ?? undefined);
        setStreamUrl(streamUrl);
        setSandboxId(id);
      } catch (err) {
        console.error("Failed to initialize desktop:", err);
        toast.error("Failed to initialize desktop");
      } finally {
        setIsInitializing(false);
      }
    };
    init();
  }, []);

  return (
    <div className="flex h-dvh relative">
      <div className="w-full hidden xl:block">
        <ResizablePanelGroup direction="horizontal" className="h-full">
          <ResizablePanel defaultSize={70} minSize={40} className="bg-black relative items-center justify-center">
            {streamUrl ? (
              <>
                <iframe src={streamUrl} className="w-full h-full" style={{ transformOrigin: "center", width: "100%", height: "100%" }} allow="autoplay" />
                <Button onClick={refreshDesktop} className="absolute top-2 right-2 bg-black/50 hover:bg-black/70 text-white px-3 py-1 rounded text-sm z-10" disabled={isInitializing}>
                  {isInitializing ? "Creating desktop..." : "New desktop"}
                </Button>
              </>
            ) : (
              <div className="flex items-center justify-center h-full text-white">
                {isInitializing ? "Initializing desktop..." : "Loading stream..."}
              </div>
            )}
          </ResizablePanel>

          <ResizableHandle withHandle />

          <ResizablePanel defaultSize={30} minSize={25} className="flex flex-col border-l border-zinc-200">
            <div className="bg-white py-4 px-4 flex justify-between items-center">
              <AISDKLogo />
            </div>

            <div className="flex-1 space-y-6 py-4 overflow-y-auto px-4" ref={desktopContainerRef}>
              {messages.map((message, i) => (
                <PreviewMessage message={message} key={message.id} isLoading={isLoading} status={status} isLatestMessage={i === messages.length - 1} />
              ))}
              <div ref={desktopEndRef} className="pb-2" />
            </div>

            {messages.length === 0 && (
              <PromptSuggestions disabled={isInitializing} submitPrompt={(prompt: string) => append({ role: "user", content: prompt })} />
            )}
            <div className="bg-white">
              <form onSubmit={handleSubmit} className="p-4">
                <Input handleInputChange={handleInputChange} input={input} isInitializing={isInitializing} isLoading={isLoading} status={status} stop={stop} />
              </form>
            </div>
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>

      <div className="w-full xl:hidden flex flex-col">
        <div className="bg-white py-4 px-4 flex justify-between items-center">
          <AISDKLogo />
        </div>

        <div className="flex-1 space-y-6 py-4 overflow-y-auto px-4" ref={mobileContainerRef}>
          {messages.map((message, i) => (
            <PreviewMessage message={message} key={message.id} isLoading={isLoading} status={status} isLatestMessage={i === messages.length - 1} />
          ))}
          <div ref={mobileEndRef} className="pb-2" />
        </div>

        {messages.length === 0 && (
          <PromptSuggestions disabled={isInitializing} submitPrompt={(prompt: string) => append({ role: "user", content: prompt })} />
        )}
        <div className="bg-white">
          <form onSubmit={handleSubmit} className="p-4">
            <Input handleInputChange={handleInputChange} input={input} isInitializing={isInitializing} isLoading={isLoading} status={status} stop={stop} />
          </form>
        </div>
      </div>
    </div>
  );
}
