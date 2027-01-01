"use client";

import { useState } from "react";
import Link from "next/link";
import { MapPin, Phone, Mail, Send, ArrowRight } from "lucide-react";
import { InstagramIcon, FacebookIcon, LinkedinIcon, YoutubeIcon } from "./SocialIcons";
import Logo from "./Logo";
import { SITE } from "@/lib/settings";
import { useStore } from "./StoreProvider";

export default function Footer() {
  const { toast } = useStore();
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);

  async function subscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) return;
    setBusy(true);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Newsletter subscriber",
          email: email.trim(),
          message: "Please add me to the ALL IN ONE wholesale newsletter for new arrivals and offers.",
          type: "newsletter",
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Subscription failed.");
      toast("You're on the list. Watch your inbox for new arrivals and offers.");
      setEmail("");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Subscription failed.", "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <footer className="site-footer">
      <div className="footer-newsletter">
        <div className="container newsletter-inner">
          <div>
            <span className="eyebrow eyebrow-light">Stay in the loop</span>
            <h3>New arrivals, restocks and trade offers — straight to your inbox.</h3>
          </div>
          <form onSubmit={subscribe} className="newsletter-form">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              aria-label="Email address for newsletter"
            />
            <button className="btn btn-primary" type="submit" disabled={busy}>
              {busy ? "Joining…" : "Subscribe"} <Send size={15} />
            </button>
          </form>
        </div>
      </div>

      <div className="container footer-grid">
        <div className="footer-brand">
          <Logo light />
          <p>
            One trusted wholesale partner for retailers, resellers and shop owners. Quality products, honest prices and
            dependable supply — all in one place.
          </p>
          <div className="footer-socials">
            {SITE.instagram && (
              <a href={SITE.instagram} target="_blank" rel="noreferrer" aria-label="Instagram">
                <InstagramIcon size={18} />
              </a>
            )}
            {SITE.facebook && (
              <a href={SITE.facebook} target="_blank" rel="noreferrer" aria-label="Facebook">
                <FacebookIcon size={18} />
              </a>
            )}
            {SITE.linkedin && (
              <a href={SITE.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn">
                <LinkedinIcon size={18} />
              </a>
            )}
            {SITE.youtube && (
              <a href={SITE.youtube} target="_blank" rel="noreferrer" aria-label="YouTube">
                <YoutubeIcon size={18} />
              </a>
            )}
          </div>
        </div>

        <div className="footer-col">
          <h4>Shop</h4>
          <Link href="/catalogue">Full Catalogue</Link>
          <Link href="/new-arrivals">New Arrivals</Link>
          <Link href="/catalogue?category=diwali-pooja-products">Diwali / Pooja Products</Link>
          <Link href="/catalogue?category=bottle-tumbler-mug">Bottle / Tumbler / Mug</Link>
          <Link href="/catalogue?category=lunch-box-bag">Lunch Box / Bag</Link>
          <Link href="/catalogue?category=household-products">Household Products</Link>
          <Link href="/catalogue?category=stationery">Stationery</Link>
          <Link href="/how-to-order">How to Order</Link>
          <Link href="/track-order">Track Order</Link>
        </div>

        <div className="footer-col">
          <h4>Company</h4>
          <Link href="/about">About Us</Link>
          <Link href="/services">Services</Link>
          <Link href="/contact">Contact Us</Link>
          <Link href="/faq">FAQ</Link>
          <Link href="/blog">Blog &amp; News</Link>
          <Link href="/shipping-policy">Shipping Policy</Link>
          <Link href="/return-refund-policy">Return &amp; Refund Policy</Link>
          <Link href="/terms">Terms &amp; Conditions</Link>
          <Link href="/privacy-policy">Privacy Policy</Link>
        </div>

        <div className="footer-col footer-contact">
          <h4>Reach us</h4>
          <p>
            <MapPin size={16} /> {SITE.address}
          </p>
          <p>
            <Phone size={16} /> <a href={SITE.phoneHref}>{SITE.phone}</a>
          </p>
          <p>
            <Mail size={16} /> <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
          </p>
          <p className="footer-hours">{SITE.hours}</p>
          <Link href="/contact" className="footer-cta">
            Send an enquiry <ArrowRight size={15} />
          </Link>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container footer-bottom-inner">
          <p>© {new Date().getFullYear()} ALL IN ONE Wholesale Co. All rights reserved.</p>
          <div className="footer-payments">
            <span>UPI</span>
            <span>Net Banking</span>
            <span>Cards</span>
            <span>Bank Transfer</span>
          </div>
          <div className="footer-legal">
            <Link href="/terms">Terms</Link>
            <Link href="/privacy-policy">Privacy</Link>
            <Link href="/shipping-policy">Shipping</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
