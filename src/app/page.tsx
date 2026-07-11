"use client";

import { useEffect, useRef, useState } from "react";
import type { WeatherResponse } from "./api/weather/route";

type Message =
  | { id: number; role: "bot"; kind: "text"; text: string }
  | { id: number; role: "bot"; kind: "weather"; data: WeatherResponse }
  | { id: number; role: "user"; kind: "text"; text: string };

let messageId = 0;
const nextId = () => ++messageId;

const GREETING: Message = {
  id: nextId(),
  role: "bot",
  kind: "text",
  text: "Hi! Type any city name and I'll tell you its current weather. 🌦️",
};

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([GREETING]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, loading]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const city = input.trim();
    if (!city || loading) return;

    setMessages((prev) => [
      ...prev,
      { id: nextId(), role: "user", kind: "text", text: city },
    ]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch(`/api/weather?city=${encodeURIComponent(city)}`);
      const body = await res.json();

      if (!res.ok) {
        setMessages((prev) => [
          ...prev,
          {
            id: nextId(),
            role: "bot",
            kind: "text",
            text: body?.error ?? "Sorry, I couldn't get the weather for that.",
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: nextId(),
            role: "bot",
            kind: "weather",
            data: body as WeatherResponse,
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: nextId(),
          role: "bot",
          kind: "text",
          text: "I couldn't reach the weather service. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto flex h-full w-full max-w-2xl flex-1 flex-col px-4">
      <header className="py-6 text-center">
        <h1 className="text-2xl font-semibold">🌦️ Weather Bot</h1>
        <p className="text-sm text-black/60 dark:text-white/60">
          Type a city, get the weather.
        </p>
      </header>

      <div
        ref={scrollRef}
        className="flex-1 space-y-4 overflow-y-auto rounded-2xl border border-black/10 bg-black/[0.02] p-4 dark:border-white/10 dark:bg-white/[0.03]"
      >
        {messages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} />
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="rounded-2xl rounded-bl-sm bg-black/5 px-4 py-2 text-sm text-black/60 dark:bg-white/10 dark:text-white/60">
              …checking the skies
            </div>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2 py-4">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="e.g. Tokyo, São Paulo, New York…"
          className="flex-1 rounded-full border border-black/15 bg-transparent px-4 py-2.5 text-sm outline-none focus:border-black/40 dark:border-white/15 dark:focus:border-white/40"
          autoFocus
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="rounded-full bg-foreground px-5 py-2.5 text-sm font-medium text-background disabled:opacity-40"
        >
          Send
        </button>
      </form>
    </main>
  );
}

function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === "user";

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${
          isUser
            ? "rounded-br-sm bg-foreground text-background"
            : "rounded-bl-sm bg-black/5 dark:bg-white/10"
        }`}
      >
        {message.kind === "text" ? (
          message.text
        ) : (
          <WeatherCard data={message.data} />
        )}
      </div>
    </div>
  );
}

function WeatherCard({ data }: { data: WeatherResponse }) {
  return (
    <div className="space-y-1.5">
      <div className="font-medium">📍 {data.location}</div>
      <div className="text-3xl">
        {data.emoji} {data.temperature}°C
      </div>
      <div className="text-black/70 dark:text-white/70">{data.description}</div>
      <div className="grid grid-cols-3 gap-2 pt-1 text-xs text-black/60 dark:text-white/60">
        <span>Feels {data.apparentTemperature}°C</span>
        <span>💧 {data.humidity}%</span>
        <span>💨 {data.windSpeed} km/h</span>
      </div>
    </div>
  );
}
