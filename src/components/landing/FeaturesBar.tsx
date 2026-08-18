"use client";

import { useEffect, useRef, useState } from "react";
import {
  Home,
  ChefHat,
  Truck,
  CalendarDays,
  Wallet,
  Users,
} from "lucide-react";
import { features } from "@/lib/landing-data";
import "@/styles/np-home.css";

const iconMap = {
  home: Home,
  chef: ChefHat,
  truck: Truck,
  calendar: CalendarDays,
  wallet: Wallet,
  users: Users,
};

export function FeaturesBar() {
  const sectionRef = useRef<HTMLElement>(null);
  const [animatable, setAnimatable] = useState(false);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;

    setAnimatable(true);

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className={`np-home-features ${animatable ? "np-home-features--js" : ""} ${
        revealed ? "np-home-features--in" : ""
      }`}
      aria-label="Why choose us"
    >
      <div className="np-home__container">
        <div className="np-home-features__grid">
          {features.map((feature) => {
            const Icon = iconMap[feature.icon as keyof typeof iconMap];
            return (
              <div key={feature.title} className="np-home-features__card">
                <div className="np-home-features__icon">
                  <Icon className="h-5 w-5" aria-hidden />
                </div>
                <div>
                  <p className="np-home-features__title">{feature.title}</p>
                  <p className="np-home-features__subtitle">{feature.subtitle}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
