"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowLeft, ShieldCheck, Truck, BadgeCheck, Check } from "lucide-react";
import type { Banner } from "@/lib/types";

const FALLBACK: Banner[] = [
  {
    id: 0,
    title: "Everything your shop needs. One wholesale catalogue.",
    subtitle: "39 categories — from diyas and bottles to lunch boxes, fans, watches and stationery — with clear prices and MOQ on every product.",
    button_text: "Explore Catalogue",
    button_link: "/catalogue",
    image: "/images/catalogue/swastik-diya-gold-silver-german-silver.webp",
    active: 1,
    sort_order: 0,
  },
];

export default function HeroCarousel({ banners }: { banners: Banner[] }) {
  const slides = banners.length > 0 ? banners : FALLBACK;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const go = useCallback((n: number) => setIndex((i) => (n + slides.length) % slides.length), [slides.length]);

  useEffect(() => {
    if (paused || slides.length < 2) return;
    const t = window.setInterval(() => setIndex((i) => (i + 1) % slides.length), 6500);
    return () => window.clearInterval(t);
  }, [paused, slides.length]);

  const slide = slides[index] ?? slides[0];

  return (
    <section
      className="hero"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-label="Featured wholesale collections"
    >
      <div className="hero-glow hero-glow-1" />
      <div className="hero-glow hero-glow-2" />
      <div className="container hero-inner">
        <div className="hero-copy" key={`copy-${slide.id}-${index}`}>
          <span className="hero-pill">
            <span className="pill-dot" /> 767 products · 39 categories · one wholesale catalogue
          </span>
          <h1>{slide.title}</h1>
          <p className="hero-sub">{slide.subtitle}</p>
          <div className="hero-buttons">
            <Link href={slide.button_link || "/catalogue"} className="btn btn-primary btn-lg">
              {slide.button_text || "Explore Catalogue"} <ArrowRight size={18} />
            </Link>
            <Link href="/how-to-order" className="btn btn-ghost btn-lg">
              How to Order
            </Link>
          </div>
          <div className="hero-trust">
            <div className="trust-avatars" aria-hidden="true">
              <span>D</span>
              <span>B</span>
              <span>L</span>
              <span>+</span>
            </div>
            <div>
              <div className="trust-stars">
                <Check size={14} />
                <strong>Catalogue-based range</strong>
              </div>
              <p>Only the products listed in our catalogue, with price and MOQ shown</p>
            </div>
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-arch" key={`img-${slide.id}-${index}`}>
            <Image
              src={slide.image}
              alt={slide.title}
              fill
              priority={index === 0}
              sizes="(max-width: 900px) 92vw, 46vw"
              className="hero-img"
            />
            <span className="hero-ring" aria-hidden="true" />
          </div>
          <div className="hero-chip hero-chip-top">
            <span className="chip-icon">
              <BadgeCheck size={20} />
            </span>
            <div>
              <strong>Clear catalogue prices</strong>
              <span>MOQ shown on every product</span>
            </div>
          </div>
          <div className="hero-chip hero-chip-bottom">
            <span className="chip-icon chip-icon-orange">
              <Truck size={20} />
            </span>
            <div>
              <strong>Fast dispatch</strong>
              <span>Pan-India delivery after order confirmation</span>
            </div>
          </div>
          <div className="hero-stamp" aria-hidden="true">
            <ShieldCheck size={22} />
            <span>
              Quality
              <br />
              checked
            </span>
          </div>
        </div>
      </div>

      {slides.length > 1 && (
        <div className="container hero-controls">
          <div className="hero-dots" role="tablist" aria-label="Hero slides">
            {slides.map((s, i) => (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={`Show slide ${i + 1}: ${s.title}`}
                className={i === index ? "is-active" : ""}
                onClick={() => go(i)}
              >
                <span />
              </button>
            ))}
          </div>
          <div className="hero-arrows">
            <span className="hero-count">
              0{index + 1} <i>/ 0{slides.length}</i>
            </span>
            <button type="button" onClick={() => go(index - 1)} aria-label="Previous slide">
              <ArrowLeft size={17} />
            </button>
            <button type="button" onClick={() => go(index + 1)} aria-label="Next slide">
              <ArrowRight size={17} />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
