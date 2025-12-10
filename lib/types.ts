export interface ToolInvocation {
  toolName: string;
  toolCallId: string;
  state: "call" | "result";
  args: any;
  result?: any;
}

export interface MessagePart {
  type: "text" | "tool-invocation";
  text?: string;
  toolInvocation?: ToolInvocation;
}

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  parts: MessagePart[];
}

export type MistralMessage = Message;
export type MistralMessagePart = MessagePart;
