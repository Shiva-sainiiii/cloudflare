"use client";
import { useEffect, useRef, useState } from "react";

export default function Home() {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [model, setModel] = useState("gemini-3.5-flash-lite");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const end = useRef(null);

useEffect(() => {
  end.current?.scrollIntoView({ behavior: "smooth" });
}, [messages, busy]);

  async function send(e) {
    e.preventDefault();
    const q = text.trim();
    if (!q || busy) return;
    const next = [...messages, { role: "user", text: q }];
    setMessages(next);
    setText("");
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next, model }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setMessages([...next, { role: "model", text: data.reply, model: data.model }]);
    } catch (err) {
      setMessages(messages);
      setText(q);
      setError(err.message || "Network error");
    }
    setBusy(false);
  }

  return (
    <main>
      <header>
        <h1>AI Chatbot</h1>
        <select aria-label="Model" value={model} onChange={(e) => setModel(e.target.value)}>
          <option value="gemini-3.5-flash-lite">3.5 Flash-Lite</option>
          <option value="gemini-3.1-flash-lite">3.1 Flash-Lite</option>
        </select>
      </header>

      <section aria-live="polite">
        {!messages.length && <p className="hint">Kuch bhi pucho.</p>}
        {messages.map((m, i) => (
          <div key={i} className={m.role}>
            {m.text}
            {m.model && <small>{m.model}</small>}
          </div>
        ))}
        {busy && <p className="hint">Soch raha hoon...</p>}
        <div ref={end} />
      </section>

      {error && <p role="alert">{error}</p>}

      <form onSubmit={send}>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Message likho" aria-label="Message" maxLength={4000} />
        <button disabled={busy}>Send</button>
      </form>
    </main>
  );
}
