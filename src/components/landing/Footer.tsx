"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Phone,
  MessageCircle,
  Clock,
  MapPin,
} from "lucide-react";
import { footerLinks, siteConfig } from "@/lib/landing-data";
import { footerBgUrl, logoUrl } from "@/lib/assets";
import "@/styles/np-footer.css";

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  );
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
    </svg>
  );
}

function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z" />
    </svg>
  );
}

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.435 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

export function Footer() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setStatus("loading");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (res.ok) {
        setStatus("success");
        setEmail("");
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  };

  return (
    <footer
      id="contact"
      className="np-footer"
      style={{ "--footer-bg": `url(${footerBgUrl})` } as React.CSSProperties}
    >
      <div className="np-footer__main">
        <div className="np-footer__grid">
          <div>
            <div className="np-footer__brand">
              <Image
                src={logoUrl}
                alt={`${siteConfig.name} logo`}
                width={48}
                height={48}
                className="np-footer__logo"
                unoptimized
              />
              <div>
                <p className="np-footer__brand-name">{siteConfig.name}</p>
                <p className="np-footer__brand-np">{siteConfig.nameNepali}</p>
              </div>
            </div>
            <p className="np-footer__tagline">
              Authentic home-style Nepali food delivered fresh across Dubai.
              Taste the Himalayas at your doorstep.
            </p>
            <div className="np-footer__social">
              {[
                { Icon: FacebookIcon, href: "#", label: "Facebook" },
                { Icon: InstagramIcon, href: "#", label: "Instagram" },
                { Icon: TikTokIcon, href: "#", label: "TikTok" },
                { Icon: WhatsAppIcon, href: `https://wa.me/${siteConfig.whatsapp}`, label: "WhatsApp" },
              ].map(({ Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target={href.startsWith("http") ? "_blank" : undefined}
                  rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
                  aria-label={label}
                  className="np-footer__social-link"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="np-footer__heading">Quick Links</h3>
            <ul className="np-footer__links">
              {footerLinks.quick.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="np-footer__link">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="np-footer__heading">Help & Support</h3>
            <ul className="np-footer__links">
              {footerLinks.support.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className="np-footer__link">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="np-footer__heading">Contact Us</h3>
            <ul className="np-footer__info">
              <li className="np-footer__info-item">
                <Phone className="np-footer__info-icon" aria-hidden />
                <div>
                  <a
                    href={`tel:${siteConfig.phone.replace(/\s/g, "")}`}
                    className="np-footer__link"
                  >
                    {siteConfig.phone}
                  </a>
                  <a
                    href={`tel:${siteConfig.phoneAlt.replace(/\s/g, "")}`}
                    className="np-footer__link"
                  >
                    {siteConfig.phoneAlt}
                  </a>
                </div>
              </li>
              <li className="np-footer__info-item">
                <MessageCircle className="np-footer__info-icon np-footer__info-icon--green" aria-hidden />
                <a
                  href={`https://wa.me/${siteConfig.whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="np-footer__link"
                >
                  Chat on WhatsApp
                </a>
              </li>
              <li className="np-footer__info-item">
                <Clock className="np-footer__info-icon" aria-hidden />
                <span className="np-footer__info-text">{siteConfig.deliveryHours}</span>
              </li>
              <li className="np-footer__info-item">
                <MapPin className="np-footer__info-icon" aria-hidden />
                <div>
                  <span className="np-footer__info-text">{siteConfig.address}</span>
                  <a
                    href="https://maps.google.com/?q=Dubai+UAE"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="np-footer__link"
                  >
                    View on Map
                  </a>
                </div>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="np-footer__heading">Newsletter</h3>
            <p className="np-footer__newsletter-text">
              Subscribe for latest offers and menu updates.
            </p>
            <form className="np-footer__form" onSubmit={handleSubscribe}>
              <input
                type="email"
                placeholder="Your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="np-footer__input"
              />
              <button
                type="submit"
                disabled={status === "loading"}
                className="np-footer__submit"
              >
                {status === "loading" ? "..." : "Join"}
              </button>
            </form>
            {status === "success" && (
              <p className="np-footer__form-msg np-footer__form-msg--ok">
                Subscribed successfully!
              </p>
            )}
            {status === "error" && (
              <p className="np-footer__form-msg np-footer__form-msg--err">
                Something went wrong. Try again.
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="np-footer__bottom">
        <p className="np-footer__copy">
          © {new Date().getFullYear()} {siteConfig.name}. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
