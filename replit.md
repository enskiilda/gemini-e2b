# AI SDK Computer Use Demo

## Overview
An AI chatbot application demonstrating Anthropic Claude 3.7 Sonnet's computer use capabilities, built with Next.js and the AI SDK by Vercel.

## Features
- Streaming text responses powered by the AI SDK
- Integration with Anthropic Claude 3.7 Sonnet's computer use tool and bash tool capabilities
- Sandbox environment with E2B for secure execution
- shadcn/ui components with Tailwind CSS

## Tech Stack
- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4
- **AI**: Anthropic Claude 3.7 Sonnet via AI SDK
- **Sandbox**: E2B Desktop for secure command execution

## Project Structure
```
├── app/
│   ├── api/
│   │   ├── chat/route.ts       # Chat API endpoint
│   │   └── kill-desktop/route.ts
│   ├── layout.tsx
│   ├── page.tsx
│   └── globals.css
├── components/
│   ├── ui/                     # shadcn/ui components
│   ├── icons.tsx
│   ├── input.tsx
│   ├── message.tsx
│   ├── project-info.tsx
│   └── prompt-suggestions.tsx
├── lib/
│   ├── e2b/
│   │   ├── tool.ts             # Computer and bash tools
│   │   └── utils.ts            # E2B sandbox utilities
│   ├── use-scroll-to-bottom.tsx
│   └── utils.ts
└── public/
```

## Development
- Run: `npm run dev -- -p 5000 -H 0.0.0.0`
- Build: `npm run build`
- Start: `npm run start`

## Configuration
- API keys are hardcoded in the codebase (lib/e2b/utils.ts and lib/e2b/tool.ts)

## Recent Changes (December 5, 2025)
1. **Grid Overlay Update**: Changed GRID_SPACING to 50px in `lib/e2b/grid-overlay.ts` (previously 25px, then 10px) to improve AI coordinate accuracy
2. **System Prompt Update**: Replaced the system prompt with a more personal, narrative style. Mistral now:
   - Communicates in warm, narrative Polish language
   - Starts each task with a text message before taking a screenshot
   - Frequently verifies actions with screenshots
   - Uses human-friendly language instead of technical jargon
   - Emphasizes function calling for all computer interactions
