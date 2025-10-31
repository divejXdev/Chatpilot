# Gemini Clone (React + Vite + Tailwind)

A minimal, clean Gemini-style chat UI built with React, Vite, Tailwind CSS, and Framer Motion.

## Setup

1. Install dependencies:

```bash
npm install
```

2. Configure your Gemini API key (recommended):

Create a file named `.env.local` (or `.env`) in the project root with:

```
VITE_GEMINI_API_KEY=YOUR_API_KEY_HERE
# Optional (defaults to gemini-1.5-flash-latest)
VITE_GEMINI_MODEL=gemini-1.5-flash-latest
```

3. Run the dev server:

```bash
npm run dev
```

Open the URL printed in the terminal.

## Features

- Sidebar with theme toggle
- Welcome screen with suggestions
- Chat bubbles with smooth animations
- Typing indicator
- Enter to send, Shift+Enter for newline
- Mobile-friendly responsive layout

## Integrate Gemini API later

`src/lib/ai.js` already calls the official Gemini SDK if `VITE_GEMINI_API_KEY` is set. Without a key, it falls back to a local simulated response.


