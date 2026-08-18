"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Phone,
  MessageCircle,
  Clock,
  MapPin,
  Mail,
  ArrowRight,
  Send,
} from "lucide-react";
import { siteConfig } from "@/lib/landing-data";

export function ContactForm() {
  const [status, setStatus] = useState<"idle" | "sent">("idle");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("sent");
  };

  return (
    <div className="np-page-contact">
      <div className="np-page__container">
        <div className="np-page-contact__layout">
          <aside className="np-page-contact__aside">
            <div className="np-page-contact__hero-card">
              <p className="np-page-contact__hero-label">We&apos;re here to help</p>
              <h2 className="np-page-contact__hero-title">
                Reach us anytime for orders, packages, or delivery questions.
              </h2>
              <a
                href={`https://wa.me/${siteConfig.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="np-page-contact__whatsapp"
              >
                <MessageCircle className="h-5 w-5" aria-hidden />
                Chat on WhatsApp
                <ArrowRight className="h-4 w-4" aria-hidden />
              </a>
            </div>

            <div className="np-page-contact__channels">
              <a
                href={`tel:${siteConfig.phone.replace(/\s/g, "")}`}
                className="np-page-contact__channel"
              >
                <span className="np-page-contact__channel-icon">
                  <Phone className="h-5 w-5" aria-hidden />
                </span>
                <span>
                  <span className="np-page-contact__channel-label">Call us</span>
                  <span className="np-page-contact__channel-value">{siteConfig.phone}</span>
                </span>
              </a>

              <a
                href={`mailto:${siteConfig.email}`}
                className="np-page-contact__channel"
              >
                <span className="np-page-contact__channel-icon">
                  <Mail className="h-5 w-5" aria-hidden />
                </span>
                <span>
                  <span className="np-page-contact__channel-label">Email</span>
                  <span className="np-page-contact__channel-value">{siteConfig.email}</span>
                </span>
              </a>

              <div className="np-page-contact__channel np-page-contact__channel--static">
                <span className="np-page-contact__channel-icon">
                  <Clock className="h-5 w-5" aria-hidden />
                </span>
                <span>
                  <span className="np-page-contact__channel-label">Delivery hours</span>
                  <span className="np-page-contact__channel-value">
                    {siteConfig.deliveryHours}
                  </span>
                </span>
              </div>

              <div className="np-page-contact__channel np-page-contact__channel--static">
                <span className="np-page-contact__channel-icon">
                  <MapPin className="h-5 w-5" aria-hidden />
                </span>
                <span>
                  <span className="np-page-contact__channel-label">Location</span>
                  <span className="np-page-contact__channel-value">{siteConfig.address}</span>
                </span>
              </div>
            </div>

            <p className="np-page-contact__note">
              Check our{" "}
              <Link href="/faqs" className="np-page-contact__note-link">
                FAQs
              </Link>{" "}
              or{" "}
              <Link href="/delivery-areas" className="np-page-contact__note-link">
                delivery areas
              </Link>{" "}
              for quick answers.
            </p>
          </aside>

          <div className="np-page-contact__form-card">
            <div className="np-page-contact__form-header">
              <h2 className="np-page-contact__form-title">Send a message</h2>
              <p className="np-page-contact__form-desc">
                Fill out the form and our team will respond within 24 hours.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="np-page-contact__form-fields">
              <div className="np-page-contact__form-row">
                <div className="np-page__field">
                  <label htmlFor="name" className="np-page__label">
                    Full name
                  </label>
                  <input
                    id="name"
                    type="text"
                    required
                    className="np-page__input"
                    placeholder="Your name"
                  />
                </div>
                <div className="np-page__field">
                  <label htmlFor="phone" className="np-page__label">
                    Phone
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    className="np-page__input"
                    placeholder="+971 ..."
                  />
                </div>
              </div>

              <div className="np-page-contact__form-row">
                <div className="np-page__field">
                  <label htmlFor="email" className="np-page__label">
                    Email
                  </label>
                  <input
                    id="email"
                    type="email"
                    required
                    className="np-page__input"
                    placeholder="you@example.com"
                  />
                </div>

                <div className="np-page__field">
                  <label htmlFor="subject" className="np-page__label">
                    Subject
                  </label>
                  <select id="subject" className="np-page__select">
                    <option>General inquiry</option>
                    <option>Monthly package</option>
                    <option>Order support</option>
                    <option>Delivery question</option>
                  </select>
                </div>
              </div>

              <div className="np-page__field">
                <label htmlFor="message" className="np-page__label">
                  Message
                </label>
                <textarea
                  id="message"
                  required
                  className="np-page__textarea"
                  placeholder="Tell us how we can help..."
                />
              </div>

              <button type="submit" className="np-page-contact__submit">
                <Send className="h-4 w-4" aria-hidden />
                Send Message
              </button>

              {status === "sent" && (
                <p className="np-page-contact__success">
                  Thank you! We will get back to you soon.
                </p>
              )}
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
