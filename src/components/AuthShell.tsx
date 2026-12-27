import { Check } from "lucide-react";
import Logo from "./Logo";

export default function AuthShell({
  children,
  image = "/images/catalogue/swastik-diya-gold-silver-german-silver.webp",
  title,
  text,
  points,
  quote,
}: {
  children: React.ReactNode;
  image?: string;
  title: string;
  text: string;
  points: string[];
  quote?: string;
}) {
  return (
    <section className="auth-page">
      <div className="container">
        <div className="auth-card">
          <aside className="auth-side" style={{ backgroundImage: `url(${image})`, backgroundSize: "cover", backgroundPosition: "center" }}>
            <div>
              <Logo light />
              <h2>{title}</h2>
              <p>{text}</p>
              <ul className="auth-side-list">
                {points.map((p) => (
                  <li key={p}>
                    <Check size={15} /> {p}
                  </li>
                ))}
              </ul>
            </div>
            {quote && <div className="auth-side-quote">“{quote}”</div>}
          </aside>
          <div className="auth-form-wrap">{children}</div>
        </div>
      </div>
    </section>
  );
}
