"use client";

import { useState } from "react";
import Link from "next/link";
import { Star } from "lucide-react";
import type { Review } from "@/lib/types";
import { formatDate } from "@/lib/settings";
import { useStore } from "./StoreProvider";

export default function ReviewSection({
  productId,
  productName,
  initialReviews,
  initialStats,
  signedIn,
  alreadyReviewed,
}: {
  productId: number;
  productName: string;
  initialReviews: Review[];
  initialStats: { count: number; average: number };
  signedIn: boolean;
  alreadyReviewed: boolean;
}) {
  const { toast } = useStore();
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    setMsg("");
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product_id: productId, rating, title, body }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Could not save your review.");
      setMsg(data.message || "Thank you! Your review is waiting for approval.");
      setTitle("");
      setBody("");
      toast("Review sent for approval.");
    } catch (error) {
      setErr(error instanceof Error ? error.message : "Could not save your review.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="related-section" id="reviews" style={{ paddingTop: 10 }}>
      <div className="section-head split">
        <div>
          <span className="eyebrow">Customer reviews</span>
          <h2>What shop owners say about {productName}.</h2>
          <p style={{ marginTop: 8, color: "var(--muted)" }}>
            {initialStats.count > 0 ? (
              <>
                <strong style={{ color: "var(--orange)" }}>{"★".repeat(Math.round(initialStats.average))}</strong>{" "}
                {initialStats.average.toFixed(1)} / 5 from {initialStats.count} review{initialStats.count === 1 ? "" : "s"}
              </>
            ) : (
              "No reviews yet. Be the first to review this product."
            )}
          </p>
        </div>
      </div>

      <div style={{ display: "grid", gap: 14, marginBottom: 26 }}>
        {initialReviews.map((r) => (
          <div key={r.id} style={{ padding: "16px 18px", borderRadius: 14, border: "1px solid var(--line)", background: "var(--white)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
              <strong>{r.name}</strong>
              <span style={{ color: "var(--orange)", letterSpacing: 2 }}>{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</span>
            </div>
            {r.title && <strong style={{ display: "block", marginTop: 4 }}>{r.title}</strong>}
            <p style={{ fontSize: 14, color: "var(--muted)", marginTop: 4 }}>{r.body}</p>
            <span style={{ fontSize: 12, color: "var(--muted)" }}>{formatDate(r.created_at)}</span>
          </div>
        ))}
      </div>

      <div className="account-card" style={{ maxWidth: 640 }}>
        <h3 style={{ display: "flex", alignItems: "center", gap: 8 }}><Star size={18} /> Write a review</h3>
        {!signedIn ? (
          <p className="muted" style={{ marginTop: 8 }}>
            Please <Link href="/login" style={{ color: "var(--orange-dark)", fontWeight: 700 }}>sign in</Link> to review this product. Only verified customers can post reviews.
          </p>
        ) : alreadyReviewed ? (
          <p className="form-success" style={{ marginTop: 8 }}>You have already reviewed this product. Thank you!</p>
        ) : msg ? (
          <p className="form-success" style={{ marginTop: 8 }}>{msg}</p>
        ) : (
          <form className="auth-form" onSubmit={submit} style={{ marginTop: 10 }}>
            <div>
              <span style={{ display: "block", fontSize: 13, fontWeight: 700, marginBottom: 6 }}>Your rating</span>
              <div style={{ display: "flex", gap: 6 }}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    aria-label={`${n} star${n === 1 ? "" : "s"}`}
                    onClick={() => setRating(n)}
                    style={{ fontSize: 26, color: n <= rating ? "var(--orange)" : "var(--sand)" }}
                  >
                    ★
                  </button>
                ))}
              </div>
            </div>
            <label className="field">
              <span>Review title (optional)</span>
              <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} placeholder="Good quality at this price" />
            </label>
            <label className="field">
              <span>Your review</span>
              <textarea required rows={4} value={body} onChange={(e) => setBody(e.target.value)} maxLength={1500} placeholder="How was the quality, packing and price? (min. 10 characters)" />
            </label>
            {err && <p className="form-error">{err}</p>}
            <button className="btn btn-primary" type="submit" disabled={busy}>{busy ? "Sending…" : "Submit review"}</button>
            <p className="form-note">Reviews are checked by our team before they appear on the page.</p>
          </form>
        )}
      </div>
    </div>
  );
}
