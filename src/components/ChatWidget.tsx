"use client";

import { useEffect, useRef, useState } from "react";
import { MessageCircle, X, Send, Phone, ShoppingBag, Truck, BadgeIndianRupee, UserRound } from "lucide-react";
import { SITE, WHATSAPP_LINK } from "@/lib/settings";

interface Msg {
  from: "bot" | "user";
  text: string;
}

const QUICK = [
  { key: "pricing", label: "Wholesale pricing", icon: BadgeIndianRupee },
  { key: "order", label: "Track my order", icon: Truck },
  { key: "moq", label: "Delivery & stock", icon: ShoppingBag },
  { key: "human", label: "Talk to a human", icon: UserRound },
];

function reply(key: string): string {
  switch (key) {
    case "pricing":
      return "Wholesale prices are visible on every product. You can order 1 piece or more, and stock is shown on the product page. For large volumes (500+ pcs), our team can offer slab pricing — share the product name in an enquiry.";
    case "order":
      return "Share your order number (it looks like AIO-20261226-9F3A2C) and our team will check the latest status for you. You can also open the Track Order page or see all your orders under My Account → Orders.";
    case "moq":
      return "You can order 1 piece or more, and the stock limit is shown on each product page. Orders above ₹5,000 ship free; below that a flat ₹199 applies. We pack and dispatch your order after it is confirmed, and most orders arrive in 4–7 days after dispatch.";
    case "human":
      return "Our team is here Mon–Sat, 10 AM–7 PM IST. Send your name, number and question below and we'll call or message you back within one working day.";
    default:
      return "Thanks for your message! Ask me about pricing, stock, delivery or orders, or send an enquiry to our team.";
  }
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([
    { from: "bot", text: "Hi there! Welcome to ALL IN ONE Wholesale. How can we help you today?" },
  ]);
  const [input, setInput] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", message: "" });
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open, showForm]);

  function send(text: string, isQuick = false) {
    const trimmed = text.trim();
    if (!trimmed) return;
    setMessages((m) => [...m, { from: "user", text: trimmed }]);
    setInput("");
    const key = QUICK.find((q) => q.label.toLowerCase() === trimmed.toLowerCase())?.key || "default";
    window.setTimeout(() => {
      setMessages((m) => [...m, { from: "bot", text: reply(key) }]);
      if (key === "human") setShowForm(true);
    }, 550);
    if (!isQuick && /human|agent|call|talk/i.test(trimmed)) setShowForm(true);
  }

  async function submitForm(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, email: "", type: "chat", message: form.message }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Could not send your enquiry.");
      setSent(true);
      setMessages((m) => [...m, { from: "bot", text: "Thank you! Your enquiry is with our team. We'll get back to you within one working day." }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send your enquiry.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="float-buttons">
        {open && (
          <div className="chat-panel" role="dialog" aria-label="Customer support chat">
            <div className="chat-head">
              <div className="chat-avatar">A</div>
              <div>
                <strong>ALL IN ONE Support</strong>
                <span>
                  <i className="online-dot" /> Leave a message · we reply on WhatsApp or call
                </span>
              </div>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close chat">
                <X size={19} />
              </button>
            </div>
            <div className="chat-body">
              {messages.map((m, i) => (
                <div key={i} className={`chat-msg ${m.from}`}>
                  {m.text}
                </div>
              ))}
              <div className="chat-quick">
                {QUICK.map((q) => (
                  <button key={q.key} type="button" onClick={() => send(q.label, true)}>
                    <q.icon size={14} /> {q.label}
                  </button>
                ))}
              </div>
              {showForm && !sent && (
                <form className="chat-form" onSubmit={submitForm}>
                  <input required placeholder="Your name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                  <input required placeholder="Mobile number" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                  <textarea
                    required
                    rows={2}
                    placeholder="How can we help?"
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                  />
                  {error && <p className="form-error">{error}</p>}
                  <button className="btn btn-primary btn-sm" type="submit" disabled={busy}>
                    {busy ? "Sending…" : "Send to support team"}
                  </button>
                </form>
              )}
              <div ref={endRef} />
            </div>
            <form
              className="chat-input"
              onSubmit={(e) => {
                e.preventDefault();
                send(input);
              }}
            >
              <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Type your message…" aria-label="Chat message" />
              <button type="submit" aria-label="Send message">
                <Send size={17} />
              </button>
            </form>
            <div className="chat-foot">
              <a href={SITE.phoneHref}>
                <Phone size={13} /> {SITE.phone}
              </a>
              <a href={WHATSAPP_LINK} target="_blank" rel="noreferrer">
                WhatsApp us
              </a>
            </div>
          </div>
        )}

        <div className="float-stack">
          <a href={WHATSAPP_LINK} target="_blank" rel="noreferrer" className="whatsapp-float" aria-label="Chat on WhatsApp">
            <svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true">
              <path
                fill="currentColor"
                d="M16 3C8.8 3 3 8.7 3 15.8c0 2.4.7 4.7 1.9 6.7L3 29l6.7-1.8c1.9 1 4 1.6 6.3 1.6 7.2 0 13-5.7 13-12.8S23.2 3 16 3Zm0 23.4c-2 0-3.9-.5-5.5-1.5l-.4-.2-4 1 1.1-3.8-.3-.4a10.3 10.3 0 0 1-1.6-5.5c0-5.8 4.8-10.5 10.7-10.5s10.7 4.7 10.7 10.5S22 26.4 16 26.4Zm5.9-7.9c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2s-.8 1-1 1.2c-.2.2-.4.2-.7.1-.3-.2-1.4-.5-2.6-1.6-1-.9-1.6-1.9-1.8-2.2-.2-.3 0-.5.1-.7l.5-.6c.2-.2.2-.4.3-.6.1-.2 0-.4 0-.6l-1-2.3c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.1-1.2 2.8s1.2 3.2 1.4 3.4c.2.2 2.4 3.8 5.9 5.2 3.5 1.4 3.5.9 4.1.9.6-.1 1.9-.8 2.2-1.6.3-.8.3-1.4.2-1.6-.1-.1-.3-.2-.6-.4Z"
              />
            </svg>
          </a>
          <button type="button" className="chat-float" onClick={() => setOpen((v) => !v)} aria-label={open ? "Close support chat" : "Open support chat"}>
            {open ? <X size={24} /> : <MessageCircle size={26} />}
            {!open && <span className="chat-ping" />}
          </button>
        </div>
      </div>
    </>
  );
}
