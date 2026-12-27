import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import ProseShell from "@/components/ProseShell";
import { SITE } from "@/lib/settings";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How ALL IN ONE collects, uses, stores and protects your personal information.",
  alternates: { canonical: "/privacy-policy" },
};

export default function PrivacyPolicyPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <ChevronRight size={13} />
            <span>Privacy Policy</span>
          </nav>
          <span className="eyebrow">Help &amp; policies</span>
          <h1>Privacy Policy</h1>
          <p>What we collect, why we collect it, and the choices you have. Short version: we never sell your data.</p>
        </div>
      </section>
      <ProseShell>
        <p className="prose-meta">Last updated: 26 December 2026</p>

        <h2>1. Who we are</h2>
        <p>
          ALL IN ONE Wholesale Co., {SITE.address}, is the controller of the personal information collected through this
          website. For privacy questions, contact <a href={`mailto:${SITE.supportEmail}`}>{SITE.supportEmail}</a>.
        </p>

        <h2>2. Information we collect</h2>
        <h3>Information you give us</h3>
        <ul>
          <li><strong>Account details:</strong> name, email address, mobile number, password (stored only as a secure hash) and sign-in provider.</li>
          <li><strong>Order details:</strong> business name, delivery address, phone number, email address, order notes, products ordered and payment method chosen.</li>
          <li><strong>Enquiries and chats:</strong> name, contact details, company and the message you send through forms, chat or WhatsApp.</li>
          <li><strong>Newsletter:</strong> email address if you subscribe to updates.</li>
        </ul>
        <h3>Information collected automatically</h3>
        <ul>
          <li>Basic technical information such as browser type, device type, approximate region and pages visited.</li>
          <li>A session cookie to keep you signed in, and local storage on your device for your cart and wishlist.</li>
        </ul>
        <p>We do not collect card numbers or banking passwords on this website.</p>

        <h2>3. How we use your information</h2>
        <ul>
          <li>To create and manage your account and keep you signed in.</li>
          <li>To process, confirm, pack, ship and support your orders.</li>
          <li>To reply to enquiries, provide quotes and offer customer support.</li>
          <li>To send order updates, and — only if you subscribe — new arrivals and offers. You can unsubscribe at any time.</li>
          <li>To prevent fraud, secure the website and meet legal, tax and accounting obligations.</li>
          <li>To understand how the website is used so we can improve it.</li>
        </ul>

        <h2>4. Legal bases</h2>
        <p>
          We process personal data to perform a contract with you (for example, fulfilling an order), with your consent (for
          marketing emails or optional sign-in providers), to comply with legal obligations, and for our legitimate interests
          in running and securing our business. Where consent is the basis, you can withdraw it at any time.
        </p>

        <h2>5. Cookies and local storage</h2>
        <ul>
          <li><strong>Session cookie:</strong> an essential, HTTP-only cookie that keeps you signed in. It cannot be read by page scripts.</li>
          <li><strong>Local storage:</strong> your cart and wishlist are saved in your browser so they are still there when you return. They are not sent to us until you place an order.</li>
          <li><strong>Google sign-in state cookie:</strong> a short-lived cookie used only to protect the Google sign-in flow.</li>
        </ul>
        <p>We do not use advertising cookies or sell data to data brokers. You can clear cookies and local storage in your browser settings at any time; some features may stop working.</p>

        <h2>6. Sharing your information</h2>
        <p>We share only what is needed, and only with:</p>
        <ul>
          <li>Courier and logistics partners, to deliver your order and provide tracking.</li>
          <li>Payment and banking partners, to confirm and reconcile payments.</li>
          <li>Technology providers such as hosting and email services, under appropriate confidentiality and security terms.</li>
          <li>Law enforcement, regulators or courts, where required by law or to protect our rights.</li>
          <li>A buyer or successor, if our business is reorganised or sold, subject to this policy.</li>
        </ul>
        <p>We never sell your personal information.</p>

        <h2>7. Google sign-in</h2>
        <p>
          If you choose “Continue with Google”, Google shares your name, email address and verified status with us. We use
          these only to create or access your ALL IN ONE account. We do not receive your Google password. Your use of
          Google is also governed by Google&apos;s own privacy policy.
        </p>

        <h2>8. Data retention</h2>
        <ul>
          <li>Account data is kept while your account is active and for a reasonable period afterwards.</li>
          <li>Order and invoice records are kept for as long as tax and accounting laws require.</li>
          <li>Enquiries and chat messages are kept for up to 24 months unless needed longer for a dispute.</li>
          <li>Expired sessions and used password-reset tokens are deleted or invalidated.</li>
        </ul>

        <h2>9. Security</h2>
        <p>
          We use industry-standard measures including hashed passwords (bcrypt), hashed session tokens, HTTP-only cookies and
          restricted access to administrative tools. No method of transmission or storage is completely secure, so please use
          a strong, unique password and tell us promptly if you notice unusual account activity.
        </p>

        <h2>10. Your rights</h2>
        <p>Subject to applicable law, you can ask us to:</p>
        <ul>
          <li>Access the personal information we hold about you.</li>
          <li>Correct information that is inaccurate or incomplete.</li>
          <li>Delete your account and personal information, where we do not need to keep it for legal reasons.</li>
          <li>Withdraw consent for marketing communications.</li>
          <li>Raise a complaint with the appropriate data protection authority.</li>
        </ul>
        <p>
          To exercise these rights, email <a href={`mailto:${SITE.supportEmail}`}>{SITE.supportEmail}</a>. We may need to verify
          your identity before acting on a request and will respond within a reasonable time.
        </p>

        <h2>11. Children</h2>
        <p>This website is for businesses and is not directed at children under 18. We do not knowingly collect their personal information.</p>

        <h2>12. Changes to this policy</h2>
        <p>
          We may update this policy as our services change. The latest version is always on this page with its “Last updated”
          date. Material changes will be highlighted on the website where appropriate.
        </p>

        <div className="prose-callout">
          <p>
            Privacy question or request? Email <a href={`mailto:${SITE.supportEmail}`}>{SITE.supportEmail}</a> or call{" "}
            <a href={SITE.phoneHref}>{SITE.phone}</a> ({SITE.hours}). See also our <Link href="/terms">Terms &amp; Conditions</Link>.
          </p>
        </div>
      </ProseShell>
    </>
  );
}
