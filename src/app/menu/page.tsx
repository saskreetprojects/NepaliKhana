import type { Metadata } from "next";
import "@/styles/np-menu.css";
import { getMenuData, getTodaysSpecials } from "@/lib/menu-data";
import { MenuPageClient } from "@/components/menu/MenuPageClient";

export const metadata: Metadata = {
  title: "Menu | Nepali Khana — Authentic Nepali Food in Dubai",
  description:
    "Browse our full menu of authentic Nepali dishes — dal bhat, momo, curry, chowmein and more. Delivered fresh across Dubai.",
  openGraph: {
    title: "Menu | Nepali Khana",
    description:
      "Browse our full menu of authentic Nepali dishes — dal bhat, momo, curry, chowmein and more.",
    images: [
      {
        url: "/images/heroimg.png",
        width: 1200,
        height: 630,
        alt: "Nepali Khana Menu — Authentic Nepali Food in Dubai",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/images/heroimg.png"],
  },
};

export default async function MenuPage() {
  const [{ categories, items }, todaysSpecials] = await Promise.all([
    getMenuData(),
    getTodaysSpecials(),
  ]);

  return (
    <MenuPageClient
      categories={categories}
      items={items}
      todaysSpecials={todaysSpecials}
    />
  );
}
