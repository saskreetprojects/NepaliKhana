"use client";

import { CartProvider } from "@/context/CartContext";
import { SiteHeader } from "@/components/shared/SiteHeader";
import { WhatsAppButton } from "@/components/landing/WhatsAppButton";
import { MenuBrowser } from "@/components/menu/MenuBrowser";
import { MenuCartDrawer } from "@/components/menu/MenuCartDrawer";
import { MenuFloatingCart } from "@/components/menu/MenuFloatingCart";
import type { MenuCategory, MenuFoodItem } from "@/lib/menu-data";

type MenuPageClientProps = {
  categories: MenuCategory[];
  items: MenuFoodItem[];
  todaysSpecials: MenuFoodItem[];
};

export function MenuPageClient({
  categories,
  items,
  todaysSpecials,
}: MenuPageClientProps) {
  return (
    <CartProvider>
      <div className="np-menu-page">
        <SiteHeader />
        <main>
          <MenuBrowser
            categories={categories}
            items={items}
            todaysSpecials={todaysSpecials}
          />
        </main>
        <WhatsAppButton />
        <MenuFloatingCart />
        <MenuCartDrawer />
      </div>
    </CartProvider>
  );
}
