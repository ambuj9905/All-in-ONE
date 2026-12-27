import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, Phone, Mail, MapPin, Clock, MessageCircle } from "lucide-react";
import { InstagramIcon, FacebookIcon, LinkedinIcon, YoutubeIcon } from "@/components/SocialIcons";
import ContactForm from "@/components/ContactForm";
import { SITE, WHATSAPP_LINK } from "@/lib/settings";

export const metadata: Metadata = {
  title: "Contact Us — Talk to the ALL IN ONE Wholesale Team",
  description:
    "Contact ALL IN ONE Wholesale Co. for trade pricing, bulk orders, product enquiries or order support. Call, WhatsApp, email or send the enquiry form.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <ChevronRight size={13} />
            <span>Contact Us</span>
          </nav>
          <span className="eyebrow">We&apos;re here to help</span>
          <h1>Let&apos;s talk wholesale.</h1>
          <p>
            Questions about a product, a bulk quote or an order on its way? Call, WhatsApp, email or send the form — a real
            person from our team will get back to you within one working day.
          </p>
        </div>
      </section>

      <div className="container contact-layout">
        <div>
          <div className="contact-cards">
            <a href={SITE.phoneHref} className="contact-card">
              <span className="feature-icon">
                <Phone size={21} />
              </span>
              <h3>Call us</h3>
              <p>{SITE.phone}</p>
              <p>{SITE.hours}</p>
            </a>
            <a href={`mailto:${SITE.email}`} className="contact-card">
              <span className="feature-icon">
                <Mail size={21} />
              </span>
              <h3>Email us</h3>
              <p>{SITE.email}</p>
              <p>{SITE.supportEmail}</p>
            </a>
            <a href={WHATSAPP_LINK} target="_blank" rel="noreferrer" className="contact-card">
              <span className="feature-icon">
                <MessageCircle size={21} />
              </span>
              <h3>WhatsApp</h3>
              <p>Chat with our wholesale desk</p>
              <p>Fastest reply · 10 AM – 7 PM IST</p>
            </a>
            <div className="contact-card">
              <span className="feature-icon">
                <MapPin size={21} />
              </span>
              <h3>Visit our outlet</h3>
              <p>{SITE.address}</p>
            </div>
          </div>

          <div className="contact-map-card">
            <span className="eyebrow eyebrow-light">Wholesale outlet</span>
            <h3>Come see the range in person.</h3>
            <p>
              Walk through our Sasaram outlet, feel the quality and pick your favourites. Appointment recommended for large
              buying teams.
            </p>
            <p style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 7 }}>
              <Clock size={15} /> {SITE.hours}
            </p>
            <div className="contact-socials">
              {SITE.instagram && (
                <a href={SITE.instagram} target="_blank" rel="noreferrer" aria-label="Instagram">
                  <InstagramIcon size={17} />
                </a>
              )}
              {SITE.facebook && (
                <a href={SITE.facebook} target="_blank" rel="noreferrer" aria-label="Facebook">
                  <FacebookIcon size={17} />
                </a>
              )}
              {SITE.linkedin && (
                <a href={SITE.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn">
                  <LinkedinIcon size={17} />
                </a>
              )}
              {SITE.youtube && (
                <a href={SITE.youtube} target="_blank" rel="noreferrer" aria-label="YouTube">
                  <YoutubeIcon size={17} />
                </a>
              )}
            </div>
          </div>
        </div>

        <ContactForm />
      </div>
    </>
  );
}
