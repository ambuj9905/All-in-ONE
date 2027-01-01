"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Search, User, Heart, ShoppingBag, Menu, X, ChevronDown, Phone, ArrowRight } from "lucide-react";
import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";
import { useStore } from "./StoreProvider";
import { SITE } from "@/lib/settings";

interface NavCategory {
  id: number;
  name: string;
  slug: string;
}

const NAV = [
  { label: "Catalogue", href: "/catalogue", hasMenu: true },
  { label: "Categories", href: "/categories" },
  { label: "New Arrivals", href: "/new-arrivals" },
  { label: "How to Order", href: "/how-to-order" },
  { label: "About Us", href: "/about" },
  { label: "Contact Us", href: "/contact" },
];

export default function Header({ categories }: { categories: NavCategory[] }) {
  const pathname = usePathname();
  const router = useRouter();
  const { cartCount, wishlistCount } = useStore();
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const searchInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setSearchOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (searchOpen) window.setTimeout(() => searchInput.current?.focus(), 60);
  }, [searchOpen]);

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = query.trim();
    router.push(q ? `/catalogue?q=${encodeURIComponent(q)}` : "/catalogue");
    setSearchOpen(false);
    setQuery("");
  }

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    if (href === "/catalogue") return pathname.startsWith("/catalogue") || pathname.startsWith("/product/");
    return pathname === href || pathname.startsWith(href + "/");
  }

  return (
    <header className={`site-header arte-header ${scrolled ? "is-scrolled" : ""}`}>
      <div className="nav-wrap">
        <div className="container nav-inner">
          <button type="button" className="icon-btn menu-btn nav-menu-left" aria-label="Open menu" onClick={() => setMobileOpen(true)}>
            <Menu size={21} />
          </button>

          <Logo light />

          <nav className="desktop-nav" aria-label="Main navigation">
            {NAV.map((item) =>
              item.hasMenu ? (
                <div className="nav-item has-menu" key={item.href}>
                  <Link href={item.href} className={`nav-link ${isActive(item.href) ? "is-active" : ""}`}>
                    {item.label} <ChevronDown size={13} />
                  </Link>
                  <div className="nav-dropdown">
                    <div className="nav-dropdown-inner">
                      <span className="dropdown-label">Shop by category</span>
                      {categories.map((c) => (
                        <Link key={c.id} href={`/catalogue?category=${c.slug}`} className="dropdown-link" prefetch={false}>
                          {c.name} <ArrowRight size={13} />
                        </Link>
                      ))}
                      <Link href="/catalogue" className="dropdown-all">
                        View full catalogue <ArrowRight size={13} />
                      </Link>
                    </div>
                  </div>
                </div>
              ) : (
                <Link key={item.href} href={item.href} className={`nav-link ${isActive(item.href) ? "is-active" : ""}`}>
                  {item.label}
                </Link>
              )
            )}
          </nav>

          <div className="nav-actions">
            <button type="button" className="icon-btn" aria-label="Search products" onClick={() => setSearchOpen((v) => !v)}>
              <Search size={18} />
            </button>
            <Link href="/account" className="icon-btn" aria-label="My account">
              <User size={18} />
            </Link>
            <span className="hide-mobile">
              <ThemeToggle />
            </span>
            <Link href="/wishlist" className="icon-btn hide-mobile" aria-label={`Wishlist, ${wishlistCount} items`}>
              <Heart size={18} />
              {wishlistCount > 0 && <span className="count-badge">{wishlistCount}</span>}
            </Link>
            <Link href="/cart" className="icon-btn" aria-label={`Shopping cart, ${cartCount} items`}>
              <ShoppingBag size={18} />
              {cartCount > 0 && <span className="count-badge">{cartCount}</span>}
            </Link>
          </div>
        </div>

        {searchOpen && (
          <div className="search-panel">
            <div className="container">
              <form onSubmit={submitSearch} className="search-form">
                <Search size={17} />
                <input
                  ref={searchInput}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search diyas, bottles, lunch boxes, fans, stationery…"
                  aria-label="Search the catalogue"
                />
                <button type="submit" className="btn btn-primary btn-sm">
                  Search
                </button>
                <button type="button" className="icon-btn" onClick={() => setSearchOpen(false)} aria-label="Close search">
                  <X size={18} />
                </button>
              </form>
              <div className="search-suggestions">
                <span>Popular:</span>
                {["Diya", "Tumbler", "Lunch box", "Chopper", "Ring light"].map((s) => (
                  <button key={s} type="button" onClick={() => router.push(`/catalogue?q=${encodeURIComponent(s)}`)}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className={`mobile-drawer ${mobileOpen ? "is-open" : ""}`} aria-hidden={!mobileOpen}>
        <div className="drawer-backdrop" onClick={() => setMobileOpen(false)} />
        <aside className="drawer-panel" aria-label="Mobile navigation">
          <div className="drawer-head">
            <Logo />
            <button type="button" className="icon-btn" onClick={() => setMobileOpen(false)} aria-label="Close menu">
              <X size={21} />
            </button>
          </div>
          <form onSubmit={submitSearch} className="drawer-search">
            <Search size={16} />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search products…" aria-label="Search products" />
          </form>
          <nav className="drawer-nav">
            <Link href="/" className={isActive("/") ? "is-active" : ""}>
              Home <ArrowRight size={15} />
            </Link>
            {NAV.map((item) => (
              <Link key={item.href} href={item.href} className={isActive(item.href) ? "is-active" : ""}>
                {item.label} <ArrowRight size={15} />
              </Link>
            ))}
            <Link href="/account">My Account</Link>
            <Link href="/faq">FAQ</Link>
            <Link href="/blog">Blog &amp; News</Link>
            <Link href="/wishlist">Wishlist ({wishlistCount})</Link>
            <Link href="/cart">Cart ({cartCount})</Link>
          </nav>
          <div className="drawer-foot">
            <a href={SITE.phoneHref} className="btn btn-outline btn-sm">
              <Phone size={14} /> {SITE.phone}
            </a>
            <p>{SITE.hours}</p>
          </div>
        </aside>
      </div>
    </header>
  );
}
