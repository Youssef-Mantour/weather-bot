# 🌦️ Weather Bot

A tiny Next.js chatbot: type any city name and it replies with that city's **current weather** — temperature, conditions, feels-like, humidity, and wind — in a conversational chat interface.

No API key required. Weather data comes from the free [Open-Meteo](https://open-meteo.com/) API (which also handles city geocoding), so the app runs instantly after cloning.

## Demo

Type `Tokyo`, `São Paulo`, or `New York` and the bot answers with a weather card:

```
📍 Tokyo, Japan
☀️ 28°C
Clear sky
Feels 30°C   💧 62%   💨 11 km/h
```

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and start typing city names.

## How it works

- **`src/app/page.tsx`** — the client-side chat UI (message thread, input, loading state).
- **`src/app/api/weather/route.ts`** — a server route that:
  1. Geocodes the city name to coordinates via Open-Meteo's geocoding API.
  2. Fetches current conditions for those coordinates.
  3. Returns a clean JSON payload for the UI.
- **`src/lib/weather-codes.ts`** — maps WMO weather codes to a description + emoji.

## Tech stack

- [Next.js](https://nextjs.org/) 16 (App Router)
- React 19 + TypeScript
- Tailwind CSS v4
- [Open-Meteo](https://open-meteo.com/) for weather + geocoding (no key)

## License

MIT
