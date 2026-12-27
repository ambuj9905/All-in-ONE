"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Search } from "lucide-react";

export default function TrackOrderForm() {
  const router = useRouter();
  const [number, setNumber] = useState("");
  const [error, setError] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const clean = number.trim().toUpperCase();
    if (!/^AIO-[A-Z0-9-]+$/.test(clean)) {
      setError("Please enter a valid order number, for example AIO-20261227-9F3A2C.");
      return;
    }
    setError("");
    router.push(`/order-confirmation/${encodeURIComponent(clean)}`);
  }

  return (
    <form className="track-form" onSubmit={submit} noValidate>
      <label className="field field-full">
        <span>Order number</span>
        <input
          value={number}
          onChange={(e) => setNumber(e.target.value)}
          placeholder="AIO-20261227-9F3A2C"
          autoComplete="off"
          aria-label="Order number"
        />
      </label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="btn btn-primary btn-lg" type="submit">
        <Search size={17} /> Track order <ArrowRight size={17} />
      </button>
    </form>
  );
}
