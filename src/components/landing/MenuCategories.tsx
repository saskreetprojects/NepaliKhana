import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { menuCategories } from "@/lib/landing-data";
import { menuCategoryImageUrl } from "@/lib/assets";

export function MenuCategories() {
  return (
    <section id="menu" className="np-home-menu np-home__section">
      <div className="np-home__container">
        <header className="np-home__header">
          <span className="np-home__eyebrow">Explore</span>
          <h2 className="np-home__title">Our Menu</h2>
          <p className="np-home__subtitle">
            From momos to dal bhat - browse every category of authentic Nepali cuisine.
          </p>
        </header>

        <div className="np-home-menu__grid">
          {menuCategories.map((category) => {
            const imageUrl = menuCategoryImageUrl(category.slug);
            return (
              <Link
                key={category.name}
                href="/menu"
                className="np-home-menu__item"
              >
                <div className="np-home-menu__image-wrap">
                  {imageUrl && (
                    <Image
                      src={imageUrl}
                      alt={category.name}
                      fill
                      className="np-home-menu__image"
                      sizes="(max-width: 640px) 22vw, (max-width: 1024px) 12vw, 140px"
                    />
                  )}
                </div>
                <span className="np-home-menu__label">{category.name}</span>
              </Link>
            );
          })}
        </div>

        <div className="np-home-menu__cta-wrap">
          <Link href="/menu" className="np-home-menu__cta">
            View Full Menu
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}
