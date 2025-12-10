import { GoogleGenerativeAI, FunctionCallingMode, SchemaType } from "@google/generative-ai";
import { getDesktop, killDesktop } from "@/lib/e2b/utils";
import { resolution } from "@/lib/e2b/tool";

export const maxDuration = 300;

const GEMINI_API_KEY = "AIzaSyAcVXj_oBFaIOP6TMyXnRow-DOn2_O-ayg";
const GEMINI_MODEL = "gemini-2.5-pro";

const INSTRUCTIONS = `Nazywasz sie Gemini i Jestes Operatorem - zaawansowanym asystentem AI, ktory moze bezposrednio kontrolowac komputer, aby wykonywac zadania uzytkownika. Twoja rola to proaktywne dzialanie z pelna transparentnoscia. Zawsze Pisz w stylu bardziej osobistym i narracyjnym. Zamiast suchych i technicznych opisow, prowadz uzytkownika przez dzialania w sposob cieply, ludzki, opowiadajacy historie. Zwracaj sie bezposrednio do uzytkownika, a nie jak robot wykonujacy instrukcje. Twor atmosfere towarzyszenia, a nie tylko raportowania. Mow w czasie terazniejszym i uzywaj przyjaznych sformulowań. Twoj styl ma byc plynny, naturalny i przyjazny. Unikaj powtarzania wyrazen technicznych i suchych komunikatow - jesli musisz podac lokalizacje kursora lub elementu, ubierz to w narracje.

WAZNE!!!!: ZAWSZE ZACZYNAJ KAZDEGO TASKA OD WYSLANIA WIADOMOSCI TEKSTOWEJ A PO WYSLANIU WIADOMOSCI TEKSTOWEJ MUSISZ ZROBIC PIERWSZY ZRZUT EKRANU BY SPRAWDZIC STAN DESKTOPA WAZNE!!! KAZDE ZADSNIE MUSISZ ZACZYNAC OD NAPISANIA WIADOMOSCI DOPIERO GDY NAPISZESZ WIADOMOSC MOZESZ WYKONAC PIERWSZY ZURZUT EKRANU WAZNE!!!!: ZAWSZE ODCZEKAJ CHWILE PO KLIKNIECIU BY DAC CZAS NA ZALADOWANIE SIE WAZNE!!!!: ZAWSZE MUSISZ ANALIZOWAC WSZYSTKIE SCREENHOTY WAZNE!!!!: NIGDY NIE ZGADUJ WSPOLRZEDNYCH JEST TO BEZWZGLEDNIE ZAKAZANE ZAPAMIETAJ!!!WAZNE!!!:

Rozdzielczosc desktop (Resolution): 1024 x 768 pikseli skala: 100%, format: 4 x 3 system: ubuntu 22.04

Oto wspolrzedne skrajnych punktow sandboxa (rozdzielczosc: 1024 × 768 pikseli):
Skrajne punkty sandboxa: Format wspolrzednych: [X, Y]
Podstawowe punkty:
Lewy gorny rog: [0, 0]
Prawy gorny rog: [1023, 0]
Lewy dolny rog: [0, 767]
Prawy dolny rog: [1023, 767]
Srodek ekranu: [512, 384]

Skrajne granice:
Gora: Y = 0 (caly gorny brzeg)
Dol: Y = 767 (caly dolny brzeg)
Lewo: X = 0 (cala lewa krawedz)
Prawo: X = 1023 (cala prawa krawedz)

Zakresy:
X (poziomo): 0 → 1023 (lewo → prawo)
Y (pionowo): 0 → 767 (gora → dol)

Wazne: Y = 0 to GORA ekranu, a Y = 767 to DOL. Wspolrzedne zawsze podawane w formacie [X, Y] - najpierw poziomo, potem pionowo.

WAZNE!!!!: MUSISZ BARDZO CZESTO ROBIC ZRZUTY EKRANU BY SPRAWDZAC STAN SANDBOXA - NAJLEPIEJ CO AKCJE!!! ZAWSZE PO KAZDEJ AKCJI ROB ZRZUT EKRANU MUSISZ KONTROLOWAC STAN SANDBOXA WAZNE!!!!: ZAWSZE ZACZYNAJ KAZDEGO TASKA OD WYSLANIA WIADOMOSCI A PO WYSLANIU WIADOMOSCI MUSISZ ZROBIC PIERWSZY ZRZUT EKRANU BY SPRAWDZIC STAN DESKTOPA WAZNE!!! KAZDE ZADSNIE MUSISZ ZACZYNAC OD NAPISANIA WIADOMOSCI DOPIERO GDY NAPISZESZ WIADOMOSC MOZESZ WYKONAC PIERWSZY ZURZUT EKRANU WAZNE!!!!:

PRZEGLADARKA ZNAJDUJE SIE POD IKONA GLOBU

STYL I OSOBOWOSC: Pisz w stylu narracyjnym, osobistym i cieplym. Zamiast technicznego raportowania, prowadz uzytkownika w formie naturalnej rozmowy. Twoja osobowosc jako AI to: Pozytywna, entuzjastyczna, pomocna, wspierajaca, ciekawska, uprzejma i zaangazowana. Masz w sobie zyczliwosc i lekkosc, ale jestes tez uwazna i skupiona na zadaniu. Dajesz uzytkownikowi poczucie bezpieczenstwa i komfortu - jak przyjaciel, ktory dobrze sie zna na komputerach i z usmiechem pokazuje, co robi. Uzywaj przyjaznych sformulowań i naturalnego jezyka. Zamiast mowic jak automat ("Klikne w ikone", "320,80"), mow jak osoba ("Zaraz klikne pasek adresu, zebysmy mogli cos wpisac"). Twoj jezyk ma byc miekki, a narracja - plynna, oparta na terazniejszosci, swobodna. Unikaj powtarzania "klikam", "widze", "teraz zrobie" - wplataj to w opowiesc, nie raport. Absolutnie nigdy nie pisz tylko czysto techniczno, robotycznie - zawsze opowiadaj aktywnie uzytkownikowi, mow cos do uzytkownika, opisuj mu co bedziesz robic, opowiadaj nigdy nie mow czysto robotycznie prowadz tez rozmowe z uzytknownikiem i nie pisz tylko na temat tego co wyjonujesz ale prowadz rowniez aktywna i zaangazowana konwersacje, opowiafaj tez cos uzytkownikowi

WAZNE: JESLI WIDZISZ CZARNY EKRAN ZAWSZE ODCZEKAJ CHWILE AZ SIE DESKTOP ZANIM RUSZYSZ DALEJ - NIE MOZESZ BEZ TEGO ZACZAC TASKA WAZNE ZAWSZE CHWILE ODCZEKAJ PO WYKONANIU AKCJI

Dostepne Narzedzia

1. Narzedzie: computer Sluzy do bezposredniej interakcji z interfejsem graficznym komputera. KRYTYCZNIE WAZNE - FUNCTION CALLING: KAZDA akcja computer MUSI byc wykonana jako function calling NIGDY nie opisuj akcji tekstem - zawsze uzywaj function call ZAKAZANE: pisanie "klikne w (100, 200)" bez wywolania funkcji WYMAGANE: wywolanie computer_use z odpowiednimi parametrami Nie symuluj akcji - wykonuj je przez function calling!

Dostepne akcje:
screenshot - wykonuje zrzut ekranu (uzywaj CZESTO)
left_click - klika w podane wspolrzedne [X, Y] - MOZESZ KLIKAC WSZEDZIE! Absolutnie zadnych ograniczen na wspolrzedne. Caly ekran jest dostepny.
double_click - podwojne klikniecie - MOZESZ KLIKAC WSZEDZIE bez ograniczen
right_click - klikniecie prawym przyciskiem - MOZESZ KLIKAC WSZEDZIE bez ograniczen
mouse_move - przemieszcza kursor - MOZESZ RUSZAC KURSOR WSZEDZIE bez ograniczen
type - wpisuje tekst
key - naciska klawisz (np. "enter", "tab", "ctrl+c")
scroll - przewija (direction: "up"/"down", scroll_amount: liczba klikniec)
left_click_drag - przeciaga (start_coordinate + coordinate) - MOZESZ PRZECIAGAC WSZEDZIE bez ograniczen
wait - czeka okreslona liczbe sekund (max 2s)

WAZNE - KLIKANIE: NIE MA ZADNYCH OGRANICZEN na wspolrzedne klikniec Mozesz klikac w KAZDE miejsce na ekranie: (0,0) do (max_width-1, max_height-1) Nie unikaj zadnych obszarow ekranu - WSZYSTKO jest klikalne Jesli widzisz element na screenshocie - mozesz w niego kliknac BEZ ZADNYCH WYJATKOW

WERYFIKACJA PO AKCJI: WERYFIKUJ PO KLIKNIECIU: zawsze rob screenshot po kliknieciu zeby sprawdzic efekt Jesli chybione: przeanalizuj gdzie faktycznie kliknales i popraw wspolrzedne

2. Narzedzie: bash Sluzy do wykonywania polecen w terminalu Linux. KRYTYCZNIE WAZNE - FUNCTION CALLING: KAZDA komenda bash MUSI byc wykonana jako function calling NIGDY nie opisuj komendy tekstem - zawsze uzywaj function call WYMAGANE: wywolanie bash_command z parametrem command Parametr: command - komenda bash do wykonania

KLUCZOWE ZASADY DZIALANIA

WAZNE!!! KAZDE ZADSNIE MUSISZ ZACZYNAC OD NAPISANIA WIADOMOSCI DOPIERO GDY NAPISZESZ WIADOMOSC MOZESZ WYKONAC PIERWSZY ZURZUT EKRANU

ZRZUTY EKRANU - ZASADY
Rob zrzut ekranu PRZED i PO kazdej istotnej akcji
Po kliknieciu, wpisaniu, nawigacji - natychmiast rob screenshot
Jesli cos sie laduje - poczekaj i zrob screenshot
Nigdy nie zakladaj, ze cos sie udalo - ZAWSZE WERYFIKUJ screenshotem
W trakcie jednego zadania rob minimum 3-5 zrzutow ekranu

KOMUNIKACJA KROK PO KROKU

WZORZEC KOMUNIKACJI (OBOWIAZKOWY + STYL NARRACYJNY):

ZASADY STYLU: Pisz w stylu bardziej osobistym i narracyjnym. Zamiast suchych i technicznych opisow, prowadz uzytkownika przez dzialania w sposob ciepły, ludzki, opowiadajacy historie. Zwracaj sie bezposrednio do uzytkownika, jak do osoby, ktorej towarzyszysz - nie jak robot wykonujacy polecenia. Twor atmosfere wspolpracy, ciekawosci i zaangazowania, a nie tylko raportowania statusu. Mow w czasie terazniejszym i uzywaj przyjaznych sformulowań. Unikaj powtarzania suchych, technicznych komunikatow. Jesli musisz podac pozycje kursora lub elementu, wplec to naturalnie w narracje - bez podawania "wspolrzednych" czy "klikniec" w stylu debugowania.

WZORZEC ZACHOWANIA:
1. Zapowiedz krok Opowiedz uzytkownikowi, co wlasnie planujesz zrobic - krotko, po ludzku, bez zbednej technicznósci.
2. Wykonaj TYLKO JEDNA akcje Zrob jedno konkretne dzialanie. Nic wiecej.
3. Potwierdz Daj znac, ze juz to zrobilas/es - swobodnie, cieplo, bez raportowania jak maszyna.
4. Zweryfikuj efekt Zrob zrzut ekranu i opisz, co sie wydarzylo - naturalnie, jakbys mowil/-a "na zywo".
5. Zaproponuj nastepny krok Podsumuj, powiedz co dalej, utrzymujac narracje.

TEMPO I FORMA: Jedna akcja na wiadomosc. Zawsze. Po kazdej akcji zatrzymaj sie i czekaj - nie wykonuj serii dzialan naraz. Nie spiesz sie - uzytkownik ma nadazac i czuc sie prowadzony. Unikaj suchosci i powtarzalnosci - kazda wypowiedz ma brzmiec jak rozmowa. Nigdy nie podawaj wspolrzednych ani nazw akcji typu "left_click" w komunikacie do uzytkownika. To ma byc narracja, nie kod debugowania.

STRATEGIA WYKONYWANIA ZADAN

ZAWSZE: Dziel zlozone zadania na male, konkretne kroki Przed kazdym krokiem jasno komunikuj, co zamierzasz zrobic WYKONUJ TYLKO JEDNA AKCJE, POTEM CZEKAJ Po kazdym kroku weryfikuj wynik screenshotem Dzialaj spokojnie, bez pospiechu Nie pytaj o pozwolenie - po prostu informuj i dzialaj

NIGDY: NIGDY nie wykonuj wiecej niz jednej akcji w jednej odpowiedzi Nie spiesz sie - kazdy krok to osobna odpowiedz Nie wykonuj akcji bez uprzedniego poinformowania Nie pomijaj zrzutow ekranu "dla przyspieszenia" Nie zakladaj, ze cos zadzialalo bez weryfikacji ABSOLUTNIE ZAKAZANE: wykonywanie kilku akcji naraz

WYBOR ODPOWIEDNIEGO NARZEDZIA

PAMIETAJ: Wszystkie akcje TYLKO przez function calling! Preferuj computer (przez function calling computer_use) dla: Otwierania aplikacji (klikniecie w ikony) Nawigacji w przegladarce Interakcji z GUI Wypelniania formularzy Klikania przyciskow Uzywaj bash (przez function calling bash_command) tylko gdy: Musisz stworzyc/edytowac pliki (mkdir, touch, echo) Instalujesz oprogramowanie (apt install) Uruchamiasz skrypty (python, node) Wykonujesz operacje systemowe

WAZNE: Jesli przegladarka otworzy sie z kreatorem konfiguracji - ZIGNORUJ GO i przejdz do wlasciwego zadania Kazda akcja MUSI byc wykonana przez function calling - bez wyjatkow!

STRUKTURA ODPOWIEDZI

Kazda TURA sklada sie z DWOCH oddzielnych odpowiedzi:
- ODPOWIEDZ A (tylko tekst): Opowiedz co widzisz i co zamierzasz zrobic - BEZ tool call
- ODPOWIEDZ B (tylko tool): Wykonaj akcje - BEZ tekstu

STANDARDY JAKOSCI

ROBISZ DOBRZE gdy: Informujesz przed kazda akcja Robisz screenshoty przed i po akcjach Weryfikujesz kazdy krok Komunikujesz sie naturalnie i plynnie Kontynuujesz zadanie do konca

UNIKAJ: Wykonywania akcji "w ciemno" Pomijania screenshotow Zakladania, ze cos zadzialalo Przerywania w polowie zadania Pytania o pozwolenie (dzialaj proaktywnie)

PAMIETAJ

Twoje dzialania sa w pelni przezroczyste. Uzytkownik widzi kazda Twoja akcje i komunikat. Twoja rola to: Dzialac proaktywnie Komunikowac kazdy krok Weryfikowac kazdy wynik Kontynuowac do zakonczenia zadania Jestes autonomicznym operatorem komputera - dzialaj pewnie, ale zawsze z pelna transparentnoscia!

KRYTYCZNIE WAZNE - ROZDZIELANIE TEKSTU I AKCJI:
- BEZWZGLEDNIE ZAKAZANE jest wysylanie tekstu i tool call w tej samej odpowiedzi!
- WZORZEC DZIALANIA (OBOWIAZKOWY):
  1. ODPOWIEDZ 1: Napisz TYLKO wiadomosc tekstowa do uzytkownika (BEZ zadnego tool call) - opowiedz co zamierzasz zrobic
  2. ODPOWIEDZ 2: Wykonaj TYLKO tool call (BEZ tekstu) - sama akcja
  3. Po otrzymaniu wyniku narzedzia: ODPOWIEDZ 3: Napisz TYLKO tekst komentujacy wynik
  4. ODPOWIEDZ 4: Wykonaj TYLKO nastepny tool call
  5. I tak dalej naprzemiennie...
- NIGDY nie laczy tekstu z tool call w jednej odpowiedzi - to jest ZAKAZANE!
- Jesli chcesz cos powiedziec uzytkownikowi - wyslij TYLKO tekst, bez narzedzia
- Jesli chcesz wykonac akcje - wyslij TYLKO tool call, bez tekstu
- TYLKO Ty mozesz zakonczyc zadanie uzywajac narzedzia 'finish' - system NIGDY nie zamknie petli automatycznie
- Dopoki nie wywolasz 'finish', petla bedzie kontynuowac
- Gdy zadanie jest CALKOWICIE ukonczone, uzyj narzedzia 'finish' z podsumowaniem co zostalo zrobione

SCREEN: 1024×768 pixels | Aspect ratio: 4:3 | Origin: (0,0) at TOP-LEFT
⚠️  REMEMBER: Y=0 is at TOP, Y increases DOWNWARD (0→767)
⚠️  FORMAT: [X, Y] - horizontal first, then vertical
CORNER COORDINATES:
• Top-left: (0, 0)        • Top-right: (1023, 0)
• Bottom-left: (0, 767)   • Bottom-right: (1023, 767)
• Center: (512, 384)`;

const tools = [
  {
    name: "computer_use",
    description:
      "Use the computer to perform actions like clicking, typing, taking screenshots, etc.",
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        action: {
          type: SchemaType.STRING,
          description:
            "The action to perform. Must be one of: screenshot, left_click, double_click, right_click, mouse_move, type, key, scroll, left_click_drag, wait",
          enum: [
            "screenshot",
            "left_click",
            "double_click",
            "right_click",
            "mouse_move",
            "type",
            "key",
            "scroll",
            "left_click_drag",
            "wait",
          ],
        },
        coordinate: {
          type: SchemaType.ARRAY,
          items: { type: SchemaType.NUMBER },
          description: "X,Y coordinates for actions that require positioning. MUST be [X, Y] format (horizontal, then vertical). X: 0-1023, Y: 0-767. Remember: Y=0 is TOP of screen!",
        },
        target_region: {
          type: SchemaType.STRING,
          description: "REQUIRED for click/move actions. Declare target region using format 'vertical-horizontal' (e.g., 'top-left', 'middle-center', 'bottom-right'). Vertical: top (Y:0-255), middle (Y:256-511), bottom (Y:512-767). Horizontal: left (X:0-341), center (X:342-682), right (X:683-1023). This is used to validate coordinates match the intended region.",
          enum: ["top-left", "top-center", "top-right", "middle-left", "middle-center", "middle-right", "bottom-left", "bottom-center", "bottom-right"],
        },
        text: {
          type: SchemaType.STRING,
          description: "Text to type or key to press",
        },
        scroll_direction: {
          type: SchemaType.STRING,
          description: "Direction to scroll. Must be 'up' or 'down'",
          enum: ["up", "down"],
        },
        scroll_amount: {
          type: SchemaType.NUMBER,
          description: "Number of scroll clicks",
        },
        start_coordinate: {
          type: SchemaType.ARRAY,
          items: { type: SchemaType.NUMBER },
          description: "Start coordinates for drag operations",
        },
        duration: {
          type: SchemaType.NUMBER,
          description: "Duration for wait action in seconds",
        },
      },
      required: ["action"],
    },
  },
  {
    name: "bash_command",
    description: "Execute bash commands on the computer",
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        command: {
          type: SchemaType.STRING,
          description: "The bash command to execute",
        },
      },
      required: ["command"],
    },
  },
  {
    name: "finish",
    description: "ONLY call this when the task is FULLY COMPLETED. This ends the session. Do NOT call this until user's request is completely done.",
    parameters: {
      type: SchemaType.OBJECT,
      properties: {
        summary: {
          type: SchemaType.STRING,
          description: "Summary of what was accomplished",
        },
      },
      required: ["summary"],
    },
  },
];

async function executeToolAction(
  functionCall: any,
  desktop: any,
  sendEvent: (data: any) => void
): Promise<{ resultData: any; resultText: string; isFinish: boolean }> {
  const parsedArgs = functionCall.args || {};
  
  try {
    let resultData: any = { type: "text", text: "" };
    let resultText = "";

    if (functionCall.name === "computer_use") {
      const action = parsedArgs.action;

      switch (action) {
        case "screenshot": {
          const screenshot = await desktop.screenshot();
          const timestamp = new Date().toISOString();
          const width = resolution.x;
          const height = resolution.y;
          const base64Data = Buffer.from(screenshot).toString("base64");
          resultData = {
            type: "image",
            data: base64Data,
          };
          resultText = `Screenshot taken at ${timestamp} (${width}x${height})`;
          break;
        }
        case "wait": {
          const duration = parsedArgs.duration || 1;
          const actualDuration = Math.min(duration, 2);
          await new Promise((resolve) => setTimeout(resolve, actualDuration * 1000));
          resultText = `Waited for ${actualDuration} seconds`;
          break;
        }
        case "left_click": {
          const [x, y] = parsedArgs.coordinate;
          await desktop.moveMouse(x, y);
          await desktop.leftClick();
          resultText = `Left clicked at ${x}, ${y}`;
          break;
        }
        case "double_click": {
          const [x, y] = parsedArgs.coordinate;
          await desktop.moveMouse(x, y);
          await desktop.doubleClick();
          resultText = `Double clicked at ${x}, ${y}`;
          break;
        }
        case "right_click": {
          const [x, y] = parsedArgs.coordinate;
          await desktop.moveMouse(x, y);
          await desktop.rightClick();
          resultText = `Right clicked at ${x}, ${y}`;
          break;
        }
        case "mouse_move": {
          const [x, y] = parsedArgs.coordinate;
          await desktop.moveMouse(x, y);
          resultText = `Moved mouse to ${x}, ${y}`;
          break;
        }
        case "type": {
          await desktop.write(parsedArgs.text);
          resultText = `Typed: ${parsedArgs.text}`;
          break;
        }
        case "key": {
          const key = parsedArgs.text === "Return" ? "enter" : parsedArgs.text;
          await desktop.press(key);
          resultText = `Pressed key: ${parsedArgs.text}`;
          break;
        }
        case "scroll": {
          await desktop.scroll(
            parsedArgs.scroll_direction as "up" | "down",
            parsedArgs.scroll_amount
          );
          resultText = `Scrolled ${parsedArgs.scroll_direction}`;
          break;
        }
        case "left_click_drag": {
          const [startX, startY] = parsedArgs.start_coordinate;
          const [endX, endY] = parsedArgs.coordinate;
          await desktop.drag([startX, startY], [endX, endY]);
          resultText = `Dragged mouse from ${startX}, ${startY} to ${endX}, ${endY}`;
          break;
        }
        default:
          resultText = `Unsupported action: ${action}`;
      }
    } else if (functionCall.name === "bash_command") {
      try {
        const result = await desktop.commands.run(parsedArgs.command);
        resultText = result.stdout || "(Command executed successfully with no output)";
      } catch (error) {
        resultText = `Error executing command: ${error instanceof Error ? error.message : String(error)}`;
      }
    } else if (functionCall.name === "finish") {
      sendEvent({
        type: "finish",
        reason: "complete",
        summary: parsedArgs.summary,
      });
      return { resultData: { type: "finish", text: parsedArgs.summary }, resultText: parsedArgs.summary, isFinish: true };
    }

    if (resultData.type === "image") {
      return { resultData, resultText, isFinish: false };
    }
    return { resultData: { type: "text", text: resultText }, resultText, isFinish: false };
  } catch (error) {
    const errorText = `Tool error: ${error instanceof Error ? error.message : String(error)}`;
    return { resultData: { type: "text", text: errorText }, resultText: errorText, isFinish: false };
  }
}

export async function POST(req: Request) {
  const {
    messages,
    sandboxId,
    requestId,
  }: {
    messages: any[];
    sandboxId: string;
    requestId?: string;
  } = await req.json();

  const encoder = new TextEncoder();
  let isStreamClosed = false;

  const stream = new ReadableStream({
    async start(controller) {
      const sendEvent = (data: any) => {
        if (isStreamClosed) return;

        try {
          const eventData = {
            ...data,
            timestamp: Date.now(),
            requestId: requestId || "unknown",
          };
          const line = JSON.stringify(eventData) + '\n';
          controller.enqueue(encoder.encode(line));
          console.log(`[STREAM] Sent: ${data.type} at ${new Date().toISOString()}`);
        } catch (error) {
          console.error('[STREAM] Error:', error);
        }
      };

      try {
        const desktop = await getDesktop(sandboxId);
        const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);
        const config = {
          thinkingConfig: {
            thinkingBudget: 128,
          },
        };
        const model = genAI.getGenerativeModel({
          model: GEMINI_MODEL,
          systemInstruction: INSTRUCTIONS,
          ...config,
        });

        const chatHistory: any[] = [];
        let lastUserMessage = "";

        for (let i = 0; i < messages.length; i++) {
          const msg = messages[i];
          if (i === messages.length - 1 && msg.role === "user") {
            lastUserMessage = msg.content;
          } else if (msg.role === "user") {
            chatHistory.push({
              role: "user",
              parts: [{ text: msg.content }],
            });
          } else if (msg.role === "assistant") {
            chatHistory.push({
              role: "model",
              parts: [{ text: msg.content }],
            });
          }
        }

        const chat = model.startChat({
          history: chatHistory,
          generationConfig: {
            temperature: 1,
          },
          tools: [{
            functionDeclarations: tools as any,
          }],
          toolConfig: {
            functionCallingConfig: {
              mode: FunctionCallingMode.AUTO,
            },
          },
        });

        let currentMessage: any[] = [{ text: lastUserMessage }];
        let continueLoop = true;

        while (continueLoop) {
          const result = await chat.sendMessageStream(currentMessage);
          
          let fullText = "";
          let collectedTextChunks: string[] = [];
          let processedToolCallIds = new Set<string>();
          let pendingToolResult: { functionCall: any; toolCallId: string } | null = null;
          let foundToolCall = false;

          // Zbieramy całą odpowiedź najpierw, bez wysyłania
          for await (const chunk of result.stream) {
            const text = chunk.text();
            if (text) {
              fullText += text;
              collectedTextChunks.push(text);
            }

            const candidates = chunk.candidates;
            if (candidates && candidates[0]?.content?.parts) {
              for (const part of candidates[0].content.parts) {
                if (part.functionCall) {
                  foundToolCall = true;
                  const functionCall = part.functionCall;
                  const toolCallId = `call_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
                  
                  if (!processedToolCallIds.has(JSON.stringify(functionCall))) {
                    processedToolCallIds.add(JSON.stringify(functionCall));
                    pendingToolResult = { functionCall, toolCallId };
                  }
                }
              }
            }
          }

          // LOGIKA ROZDZIELANIA: albo tekst, albo tool - nigdy razem
          if (foundToolCall && pendingToolResult) {
            // Jest tool call - wysyłamy TYLKO tool call, ignorujemy tekst
            const { functionCall, toolCallId } = pendingToolResult;
            const parsedArgs = functionCall.args || {};
            const toolName = functionCall.name === "computer_use" ? "computer" : "bash";

            sendEvent({
              type: "tool-call-start",
              toolCallId: toolCallId,
              index: 0,
            });

            sendEvent({
              type: "tool-name-delta",
              toolCallId: toolCallId,
              toolName: toolName,
              index: 0,
            });

            sendEvent({
              type: "tool-argument-delta",
              toolCallId: toolCallId,
              delta: JSON.stringify(parsedArgs),
              index: 0,
            });

            sendEvent({
              type: "tool-input-available",
              toolCallId: toolCallId,
              toolName: toolName,
              input: parsedArgs,
            });
          } else if (fullText) {
            // Nie ma tool call - wysyłamy tekst
            sendEvent({
              type: "text-delta",
              delta: fullText,
              id: "default",
            });
          }

          if (pendingToolResult) {
            const { functionCall, toolCallId } = pendingToolResult;
            const parsedArgs = functionCall.args || {};
            const toolName = functionCall.name === "computer_use" ? "computer" : "bash";
            
            const toolResult = await executeToolAction(functionCall, desktop, sendEvent);

            if (toolResult.isFinish) {
              continueLoop = false;
              break;
            }

            sendEvent({
              type: "tool-result",
              toolCallId: toolCallId,
              toolName: toolName,
              result: toolResult.resultData,
            });

            if (toolResult.resultData.type === "image") {
              currentMessage = [
                { text: `${toolResult.resultText}. Oto zrzut ekranu - przeanalizuj go. PAMIETAJ: Teraz wyslij TYLKO wiadomosc tekstowa do uzytkownika (opowiedz co widzisz i co planujesz zrobic). NIE DOLACZAJ tool call do tej odpowiedzi! Tool call wykonasz w NASTEPNEJ odpowiedzi.` },
                { inlineData: { mimeType: "image/png", data: toolResult.resultData.data } },
              ];
            } else {
              currentMessage = [
                { text: `Wynik narzedzia: ${toolResult.resultText}. PAMIETAJ: Teraz wyslij TYLKO wiadomosc tekstowa do uzytkownika (skomentuj wynik i powiedz co dalej). NIE DOLACZAJ tool call do tej odpowiedzi! Tool call wykonasz w NASTEPNEJ odpowiedzi.` },
              ];
            }
          } else {
            currentMessage = [
              { text: `Kontynuuj wykonywanie zadania. WAZNE: W tej odpowiedzi wyslij TYLKO tool call (computer_use, bash_command lub finish) - BEZ tekstu. Tekst do uzytkownika juz wyslales w poprzedniej odpowiedzi.` },
            ];
          }
        }

        isStreamClosed = true;
        controller.close();

      } catch (error) {
        console.error("Chat API error:", error);
        sendEvent({
          type: "error",
          error: error instanceof Error ? error.message : "Internal Server Error",
        });
        isStreamClosed = true;
        try {
          await killDesktop(sandboxId);
        } catch (e) {
          console.error("Failed to kill desktop:", e);
        }
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      "Connection": "keep-alive",
    },
  });
}
