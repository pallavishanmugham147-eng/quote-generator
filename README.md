# Quote Generator

A minimal quote generator powered by Claude (Anthropic). Quotes are generated
server-side so your API key is never exposed to the browser.

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Add your Anthropic API key
#    Edit .env and replace YOUR_API_KEY_HERE
notepad .env

# 3. Start the server
npm start
# → http://localhost:3000
```

## API

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/quote` | Generate a new quote via Claude |
| `GET` | `/api/history` | Fetch all saved quotes |
| `POST` | `/api/history` | Save a quote |
| `DELETE` | `/api/history` | Clear all saved quotes |

History is persisted to **`history.json`** on disk.

## Dev (auto-restart on save)

```bash
npm run dev
```
Requires Node 18+.
