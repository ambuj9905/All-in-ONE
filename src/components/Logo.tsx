import Link from "next/link";

export default function Logo({ light = false, compact = false }: { light?: boolean; compact?: boolean }) {
  return (
    <Link href="/" className={`logo ${light ? "logo-light" : ""}`} aria-label="ALL IN ONE — Home">
      <span className="logo-mark" aria-hidden="true">
        <svg viewBox="0 0 48 48" width="44" height="44" role="img">
          <rect x="1" y="1" width="46" height="46" rx="13" fill="#DD6428" />
          <path d="M24 10.5 36.5 37.5H30.4L24 22.2 17.6 37.5H11.5L24 10.5Z" fill="#FFF8EF" />
          <rect x="18.3" y="29.5" width="11.4" height="3.4" rx="1.7" fill="#DD6428" />
          <circle cx="24" cy="18.2" r="2.1" fill="#2A1912" />
        </svg>
      </span>
      {!compact && (
        <span className="logo-text">
          <span className="logo-name">ALL IN ONE</span>
          <span className="logo-tag">WHOLESALE CO.</span>
        </span>
      )}
    </Link>
  );
}
