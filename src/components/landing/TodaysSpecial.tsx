"use client";

import { useRef } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { todaysSpecials } from "@/lib/landing-data";

export function TodaysSpecial() {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: "left" | "right") => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({
      left: direction === "left" ? -320 : 320,
      behavior: "smooth",
    });
  };

  return (
    <section id="special" className="np-home-special np-home__section">
      <div className="np-home__container">
        <header className="np-home__header">
          <span className="np-home__eyebrow">Fresh Today</span>
          <h2 className="np-home__title">Today&apos;s Special</h2>
          <p className="np-home__subtitle">
            Chef&apos;s picks for the day - limited portions, maximum flavour.
          </p>
        </header>

        <div className="np-home-special__carousel">
          <button
            type="button"
            onClick={() => scroll("left")}
            className="np-home-special__nav np-home-special__nav--prev"
            aria-label="Scroll left"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <div ref={scrollRef} className="np-home-special__track">
            {todaysSpecials.map((item, index) => (
              <article key={item.id} className="np-home-special__card">
                <div className="np-home-special__image">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    priority={index === 0}
                    loading={index === 0 ? "eager" : "lazy"}
                    className="np-home-special__image-img object-cover"
                    sizes="288px"
                  />
                  <span className="np-home-special__tag">Daily Special</span>
                </div>
                <div className="np-home-special__body">
                  <h3 className="np-home-special__name">{item.name}</h3>
                  <div className="np-home-special__footer">
                    <div className="np-home-special__price-wrap">
                      <span className="np-home-special__price-label">Price</span>
                      <p className="np-home-special__price">AED {item.price}</p>
                    </div>
                    <button type="button" className="np-home-special__order">
                      Order
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <button
            type="button"
            onClick={() => scroll("right")}
            className="np-home-special__nav np-home-special__nav--next"
            aria-label="Scroll right"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </section>
  );
}
