"use client";

import { useMemo, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Plus, Search, X } from "lucide-react";
import type { MenuCategory, MenuFoodItem } from "@/lib/menu-data";
import { useCart } from "@/context/CartContext";

type MenuBrowserProps = {
  categories: MenuCategory[];
  items: MenuFoodItem[];
  todaysSpecials: MenuFoodItem[];
};

type SortOption = "popular" | "price-low" | "price-high" | "newest" | "name";

const badgeClass: Record<string, string> = {
  BESTSELLER: "np-menu-card__badge--bestseller",
  POPULAR: "np-menu-card__badge--popular",
  NEW: "np-menu-card__badge--new",
};

const badgeLabel: Record<string, string> = {
  BESTSELLER: "Bestseller",
  POPULAR: "Popular",
  NEW: "New",
};

const foodTypeLabel: Record<string, string> = {
  VEG: "Veg",
  NON_VEG: "Non-Veg",
  JAIN: "Jain",
};

const FOOD_TYPES = [
  { value: "VEG", label: "Veg" },
  { value: "NON_VEG", label: "Non-Veg" },
  { value: "JAIN", label: "Jain" },
] as const;

const PRICE_BANDS = [
  { value: "all", label: "Any price", max: Number.POSITIVE_INFINITY },
  { value: "15", label: "Under AED 15", max: 15 },
  { value: "25", label: "Under AED 25", max: 25 },
  { value: "40", label: "Under AED 40", max: 40 },
] as const;

const ITEMS_PER_PAGE = 12;

export function MenuBrowser({ categories, items, todaysSpecials }: MenuBrowserProps) {
  const { addItem } = useCart();
  const specialScrollRef = useRef<HTMLDivElement>(null);
  const [activeCategory, setActiveCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [foodTypes, setFoodTypes] = useState<string[]>([]);
  const [priceBand, setPriceBand] = useState<string>("all");
  const [sort, setSort] = useState<SortOption>("popular");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageFilterKey, setPageFilterKey] = useState("");
  const [showTodaysSpecial, setShowTodaysSpecial] = useState(true);

  const scrollSpecials = (direction: "left" | "right") => {
    if (!specialScrollRef.current) return;
    specialScrollRef.current.scrollBy({
      left: direction === "left" ? -320 : 320,
      behavior: "smooth",
    });
  };

  const maxPrice = useMemo(
    () => PRICE_BANDS.find((b) => b.value === priceBand)?.max ?? Number.POSITIVE_INFINITY,
    [priceBand],
  );

  const filtered = useMemo(() => {
    let result = [...items];

    if (activeCategory !== "all") {
      result = result.filter((i) => i.categorySlug === activeCategory);
    }

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      result = result.filter(
        (i) =>
          i.name.toLowerCase().includes(q) || i.description.toLowerCase().includes(q),
      );
    }

    if (foodTypes.length > 0) {
      result = result.filter((i) => foodTypes.includes(i.foodType));
    }

    result = result.filter((i) => i.price <= maxPrice);

    switch (sort) {
      case "price-low":
        result.sort((a, b) => a.price - b.price);
        break;
      case "price-high":
        result.sort((a, b) => b.price - a.price);
        break;
      case "name":
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case "newest":
        result.reverse();
        break;
      default:
        result.sort((a, b) => {
          const badgeOrder = { BESTSELLER: 0, POPULAR: 1, NEW: 2, NONE: 3 };
          return badgeOrder[a.badge] - badgeOrder[b.badge];
        });
    }

    return result;
  }, [items, activeCategory, search, foodTypes, maxPrice, sort]);

  const filterKey = `${activeCategory}|${search}|${foodTypes.join(",")}|${priceBand}|${sort}`;
  if (pageFilterKey !== filterKey) {
    setPageFilterKey(filterKey);
    setCurrentPage(1);
  }

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const pageStart = (safePage - 1) * ITEMS_PER_PAGE;
  const pageItems = filtered.slice(pageStart, pageStart + ITEMS_PER_PAGE);
  const rangeStart = filtered.length === 0 ? 0 : pageStart + 1;
  const rangeEnd = Math.min(pageStart + ITEMS_PER_PAGE, filtered.length);

  const activeFilterCount =
    foodTypes.length + (priceBand !== "all" ? 1 : 0) + (search.trim() ? 1 : 0);

  const toggleFoodType = (type: string) => {
    setFoodTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type],
    );
  };

  const clearFilters = () => {
    setFoodTypes([]);
    setPriceBand("all");
    setSearch("");
  };

  const handleAddToCart = (item: MenuFoodItem) => {
    addItem({ id: item.id, name: item.name, price: item.price, image: item.image });
  };

  const goToPage = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const pageNumbers = useMemo(() => {
    const pages: number[] = [];
    const maxVisible = 5;
    let start = Math.max(1, safePage - Math.floor(maxVisible / 2));
    const end = Math.min(totalPages, start + maxVisible - 1);
    start = Math.max(1, end - maxVisible + 1);
    for (let i = start; i <= end; i++) pages.push(i);
    return pages;
  }, [safePage, totalPages]);

  const categoryCount = categories.filter((c) => c.slug !== "all").length;

  return (
    <>
      <section className="np-menu-hero">
        <div className="np-menu-shell np-menu-hero__inner">
          <div className="np-menu-hero__copy">
            <span className="np-menu-hero__eyebrow">Fresh from our kitchen</span>
            <h1 className="np-menu-hero__title">Our Menu</h1>
            <p className="np-menu-hero__subtitle">
              Authentic home-style Nepali dishes, cooked fresh daily and delivered across Dubai.
            </p>
            <ul className="np-menu-hero__stats">
              <li>
                <strong>{items.length}</strong> dishes
              </li>
              <li>
                <strong>{categoryCount}</strong> categories
              </li>
              <li>
                <strong>Daily</strong> delivery
              </li>
            </ul>
          </div>

          <div className="np-menu-hero__search">
            <Search className="np-menu-hero__search-icon" aria-hidden />
            <input
              type="search"
              className="np-menu-hero__search-input"
              placeholder="Search for momo, dal bhat, curry…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search the menu"
            />
            {search && (
              <button
                type="button"
                className="np-menu-hero__search-clear"
                onClick={() => setSearch("")}
                aria-label="Clear search"
              >
                <X className="h-4 w-4" aria-hidden />
              </button>
            )}
          </div>
        </div>
      </section>

      <nav className="np-menu-catbar" aria-label="Menu categories">
        <div className="np-menu-shell np-menu-catbar__scroll">
          {categories.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              className={`np-menu-catbar__pill ${
                activeCategory === cat.slug ? "np-menu-catbar__pill--active" : ""
              }`}
              onClick={() => setActiveCategory(cat.slug)}
              aria-current={activeCategory === cat.slug ? "true" : undefined}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </nav>

      <div className="np-menu-body">
        <div className="np-menu-shell">
          {todaysSpecials.length > 0 && showTodaysSpecial && (
            <section className="np-menu-special-section" aria-labelledby="menu-special-title">
              <div className="np-menu-special-section__head">
                <div>
                  <span className="np-menu-special-section__eyebrow">Fresh Today</span>
                  <h2 id="menu-special-title" className="np-menu-special-section__title">
                    Today&apos;s Special
                  </h2>
                  <p className="np-menu-special-section__subtitle">
                    Chef&apos;s picks for the day — limited portions, maximum flavour.
                  </p>
                </div>
                <button
                  type="button"
                  className="np-menu-special-section__dismiss"
                  onClick={() => setShowTodaysSpecial(false)}
                  aria-label="Hide today's special"
                >
                  <X aria-hidden />
                  <span>Hide</span>
                </button>
              </div>

              <div className="np-menu-special-carousel">
                <button
                  type="button"
                  onClick={() => scrollSpecials("left")}
                  className="np-menu-special-carousel__nav np-menu-special-carousel__nav--prev"
                  aria-label="Scroll left"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>

                <div ref={specialScrollRef} className="np-menu-special-carousel__track">
                  {todaysSpecials.map((item, index) => (
                    <article key={`${item.id}-${index}`} className="np-menu-special">
                      <div className="np-menu-special__media">
                        {item.image && (
                          <Image
                            src={item.image}
                            alt={item.name}
                            fill
                            priority={index === 0}
                            loading={index === 0 ? "eager" : "lazy"}
                            className="np-menu-special__image object-cover"
                            sizes="280px"
                          />
                        )}
                        <span className="np-menu-special__tag">Daily Special</span>
                      </div>
                      <div className="np-menu-special__body">
                        <h3 className="np-menu-special__name">{item.name}</h3>
                        <div className="np-menu-special__foot">
                          <div>
                            <span className="np-menu-special__price-label">Price</span>
                            <p className="np-menu-special__price">AED {item.price}</p>
                          </div>
                          <button
                            type="button"
                            className="np-menu-special__btn"
                            onClick={() => handleAddToCart(item)}
                          >
                            <Plus aria-hidden />
                            Order
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => scrollSpecials("right")}
                  className="np-menu-special-carousel__nav np-menu-special-carousel__nav--next"
                  aria-label="Scroll right"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            </section>
          )}

          <div className="np-menu-toolbar">
            <p className="np-menu-toolbar__count">
              {filtered.length === 0
                ? "No dishes found"
                : `Showing ${rangeStart}–${rangeEnd} of ${filtered.length} dishes`}
            </p>

            <div className="np-menu-toolbar__controls">
              <div className="np-menu-toolbar__chips" role="group" aria-label="Food type">
                {FOOD_TYPES.map((type) => (
                  <button
                    key={type.value}
                    type="button"
                    className={`np-menu-toolbar__chip ${
                      foodTypes.includes(type.value)
                        ? "np-menu-toolbar__chip--active"
                        : ""
                    }`}
                    onClick={() => toggleFoodType(type.value)}
                    aria-pressed={foodTypes.includes(type.value)}
                  >
                    {type.label}
                  </button>
                ))}
              </div>

              <select
                className="np-menu-toolbar__select"
                value={priceBand}
                onChange={(e) => setPriceBand(e.target.value)}
                aria-label="Filter by price"
              >
                {PRICE_BANDS.map((band) => (
                  <option key={band.value} value={band.value}>
                    {band.label}
                  </option>
                ))}
              </select>

              <select
                className="np-menu-toolbar__select"
                value={sort}
                onChange={(e) => setSort(e.target.value as SortOption)}
                aria-label="Sort dishes"
              >
                <option value="popular">Most popular</option>
                <option value="price-low">Price: low to high</option>
                <option value="price-high">Price: high to low</option>
                <option value="name">Name A–Z</option>
                <option value="newest">Newest</option>
              </select>

              {activeFilterCount > 0 && (
                <button
                  type="button"
                  className="np-menu-toolbar__clear"
                  onClick={clearFilters}
                >
                  <X className="h-3.5 w-3.5" aria-hidden />
                  Clear ({activeFilterCount})
                </button>
              )}
            </div>
          </div>

          {pageItems.length === 0 ? (
            <div className="np-menu-empty">
              <p className="np-menu-empty__title">No dishes match your filters</p>
              <p className="np-menu-empty__text">
                Try a different category or clear your filters to see the full menu.
              </p>
              <button type="button" className="np-menu-empty__btn" onClick={clearFilters}>
                Clear filters
              </button>
            </div>
          ) : (
            <div className="np-menu-grid">
              {pageItems.map((item) => (
                <article key={item.id} className="np-menu-card">
                  <div className="np-menu-card__media">
                    {item.image && (
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        className="np-menu-card__image object-cover"
                        sizes="(max-width: 640px) 50vw, (max-width: 1280px) 33vw, 20vw"
                      />
                    )}
                    {item.badge !== "NONE" && (
                      <span
                        className={`np-menu-card__badge ${badgeClass[item.badge] ?? ""}`}
                      >
                        {badgeLabel[item.badge] ?? item.badge}
                      </span>
                    )}
                    <span
                      className={`np-menu-card__type np-menu-card__type--${item.foodType
                        .toLowerCase()
                        .replace("_", "-")}`}
                    >
                      {foodTypeLabel[item.foodType] ?? item.foodType}
                    </span>
                  </div>

                  <div className="np-menu-card__body">
                    <span className="np-menu-card__category">{item.categoryName}</span>
                    <h3 className="np-menu-card__name">{item.name}</h3>
                    <p className="np-menu-card__desc">{item.description}</p>
                    <div className="np-menu-card__foot">
                      <p className="np-menu-card__price">AED {item.price}</p>
                      <button
                        type="button"
                        className="np-menu-card__add"
                        aria-label={`Add ${item.name} to cart`}
                        onClick={() => handleAddToCart(item)}
                      >
                        <Plus className="h-4 w-4" aria-hidden />
                        Add
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {filtered.length > ITEMS_PER_PAGE && (
            <nav className="np-menu-pagination" aria-label="Menu pagination">
              <button
                type="button"
                className="np-menu-pagination__btn"
                onClick={() => goToPage(safePage - 1)}
                disabled={safePage <= 1}
              >
                <ChevronLeft className="h-4 w-4" aria-hidden />
                Prev
              </button>

              <div className="np-menu-pagination__pages">
                {pageNumbers.map((page) => (
                  <button
                    key={page}
                    type="button"
                    className={`np-menu-pagination__page ${
                      page === safePage ? "np-menu-pagination__page--active" : ""
                    }`}
                    onClick={() => goToPage(page)}
                    aria-label={`Page ${page}`}
                    aria-current={page === safePage ? "page" : undefined}
                  >
                    {page}
                  </button>
                ))}
              </div>

              <button
                type="button"
                className="np-menu-pagination__btn"
                onClick={() => goToPage(safePage + 1)}
                disabled={safePage >= totalPages}
              >
                Next
                <ChevronRight className="h-4 w-4" aria-hidden />
              </button>
            </nav>
          )}
        </div>
      </div>
    </>
  );
}
