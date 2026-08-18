import type { FoodBadge, FoodType } from "@/generated/prisma/client";
import { menuFoodImageUrl } from "@/lib/assets";
import { todaysSpecials as landingTodaysSpecials } from "@/lib/landing-data";

export type MenuFoodItem = {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string | null;
  categoryId: string;
  categorySlug: string;
  categoryName: string;
  foodType: FoodType;
  badge: FoodBadge;
  isAvailable: boolean;
  isTodaysSpecial: boolean;
};

export type MenuCategory = {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
};

export const staticCategories: MenuCategory[] = [
  { id: "all", name: "All Items", slug: "all", icon: "all" },
  { id: "dal-bhat", name: "Dal Bhat", slug: "dal-bhat", icon: "dal-bhat" },
  { id: "momo", name: "Momo", slug: "momo", icon: "momo" },
  { id: "curry", name: "Curry", slug: "curry", icon: "curry" },
  { id: "chowmein", name: "Chowmein", slug: "chowmein", icon: "chowmein" },
  { id: "snacks", name: "Snacks", slug: "snacks", icon: "snacks" },
  { id: "drinks", name: "Drinks", slug: "drinks", icon: "drinks" },
  { id: "frozen-meat", name: "Frozen Meat", slug: "frozen-meat", icon: "frozen-meat" },
  { id: "thakali-set", name: "Thakali Set", slug: "thakali-set", icon: "thakali-set" },
  { id: "breakfast", name: "Breakfast", slug: "breakfast", icon: "breakfast" },
  { id: "veg", name: "Veg", slug: "veg", icon: "veg" },
];

export const staticMenuItems: MenuFoodItem[] = [
  {
    id: "1",
    name: "Dal Bhat (Chicken)",
    description: "Traditional rice, dal, chicken curry & sides",
    price: 18,
    image: menuFoodImageUrl("dal-bhat"),
    categoryId: "dal-bhat",
    categorySlug: "dal-bhat",
    categoryName: "Dal Bhat",
    foodType: "NON_VEG",
    badge: "BESTSELLER",
    isAvailable: true,
    isTodaysSpecial: false,
  },
  {
    id: "2",
    name: "Dal Bhat (Mutton)",
    description: "Rice, dal, mutton curry & seasonal tarkari",
    price: 22,
    image: menuFoodImageUrl("dal-bhat"),
    categoryId: "dal-bhat",
    categorySlug: "dal-bhat",
    categoryName: "Dal Bhat",
    foodType: "NON_VEG",
    badge: "POPULAR",
    isAvailable: true,
    isTodaysSpecial: false,
  },
  {
    id: "3",
    name: "Veg Dal Bhat",
    description: "Rice, dal, mixed veg curry & achar",
    price: 15,
    image: menuFoodImageUrl("dal-bhat"),
    categoryId: "dal-bhat",
    categorySlug: "dal-bhat",
    categoryName: "Dal Bhat",
    foodType: "VEG",
    badge: "NONE",
    isAvailable: true,
    isTodaysSpecial: false,
  },
  {
    id: "4",
    name: "Chicken Momo (10 pcs)",
    description: "Steamed dumplings with spicy tomato chutney",
    price: 18,
    image: menuFoodImageUrl("momo"),
    categoryId: "momo",
    categorySlug: "momo",
    categoryName: "Momo",
    foodType: "NON_VEG",
    badge: "BESTSELLER",
    isAvailable: true,
    isTodaysSpecial: false,
  },
  {
    id: "5",
    name: "Buff Momo (10 pcs)",
    description: "Classic buffalo momo, home-style recipe",
    price: 16,
    image: menuFoodImageUrl("momo"),
    categoryId: "momo",
    categorySlug: "momo",
    categoryName: "Momo",
    foodType: "NON_VEG",
    badge: "POPULAR",
    isAvailable: true,
    isTodaysSpecial: false,
  },
  {
    id: "6",
    name: "Veg Momo (10 pcs)",
    description: "Steamed vegetable momo with chutney",
    price: 14,
    image: menuFoodImageUrl("momo"),
    categoryId: "momo",
    categorySlug: "momo",
    categoryName: "Momo",
    foodType: "VEG",
    badge: "NONE",
    isAvailable: true,
    isTodaysSpecial: false,
  },
  {
    id: "7",
    name: "Chicken Curry",
    description: "Rich Nepali-style chicken curry",
    price: 20,
    image: menuFoodImageUrl("curry"),
    categoryId: "curry",
    categorySlug: "curry",
    categoryName: "Curry",
    foodType: "NON_VEG",
    badge: "NONE",
    isAvailable: true,
    isTodaysSpecial: false,
  },
  {
    id: "8",
    name: "Mutton Curry Set",
    description: "Slow-cooked mutton curry with rice",
    price: 25,
    image: menuFoodImageUrl("curry"),
    categoryId: "curry",
    categorySlug: "curry",
    categoryName: "Curry",
    foodType: "NON_VEG",
    badge: "NONE",
    isAvailable: true,
    isTodaysSpecial: true,
  },
  {
    id: "9",
    name: "Chicken Chowmein",
    description: "Stir-fried noodles with chicken & vegetables",
    price: 20,
    image: menuFoodImageUrl("chowmein"),
    categoryId: "chowmein",
    categorySlug: "chowmein",
    categoryName: "Chowmein",
    foodType: "NON_VEG",
    badge: "POPULAR",
    isAvailable: true,
    isTodaysSpecial: false,
  },
  {
    id: "10",
    name: "Veg Chowmein",
    description: "Classic Nepali-style veg noodles",
    price: 16,
    image: menuFoodImageUrl("chowmein"),
    categoryId: "chowmein",
    categorySlug: "chowmein",
    categoryName: "Chowmein",
    foodType: "VEG",
    badge: "NONE",
    isAvailable: true,
    isTodaysSpecial: false,
  },
  {
    id: "11",
    name: "Sekuwa",
    description: "Grilled marinated meat with spices",
    price: 24,
    image: menuFoodImageUrl("snacks"),
    categoryId: "snacks",
    categorySlug: "snacks",
    categoryName: "Snacks",
    foodType: "NON_VEG",
    badge: "NEW",
    isAvailable: true,
    isTodaysSpecial: false,
  },
  {
    id: "12",
    name: "Thakali Set",
    description: "Full Thakali thali with dal, rice & curries",
    price: 28,
    image: menuFoodImageUrl("thakali-set"),
    categoryId: "thakali-set",
    categorySlug: "thakali-set",
    categoryName: "Thakali Set",
    foodType: "NON_VEG",
    badge: "BESTSELLER",
    isAvailable: true,
    isTodaysSpecial: false,
  },
  {
    id: "13",
    name: "Masala Chiya",
    description: "Traditional Nepali spiced milk tea",
    price: 5,
    image: menuFoodImageUrl("drinks"),
    categoryId: "drinks",
    categorySlug: "drinks",
    categoryName: "Drinks",
    foodType: "VEG",
    badge: "NONE",
    isAvailable: true,
    isTodaysSpecial: false,
  },
  {
    id: "14",
    name: "Lassi",
    description: "Sweet or salted yogurt drink",
    price: 8,
    image: menuFoodImageUrl("drinks"),
    categoryId: "drinks",
    categorySlug: "drinks",
    categoryName: "Drinks",
    foodType: "VEG",
    badge: "NONE",
    isAvailable: true,
    isTodaysSpecial: false,
  },
  {
    id: "15",
    name: "Frozen Chicken (1 kg)",
    description: "Fresh frozen chicken for home cooking",
    price: 28,
    image: menuFoodImageUrl("frozen-meat"),
    categoryId: "frozen-meat",
    categorySlug: "frozen-meat",
    categoryName: "Frozen Meat",
    foodType: "NON_VEG",
    badge: "NONE",
    isAvailable: true,
    isTodaysSpecial: false,
  },
  {
    id: "16",
    name: "Aloo Paratha Set",
    description: "Stuffed paratha with pickle & curd",
    price: 12,
    image: menuFoodImageUrl("breakfast"),
    categoryId: "breakfast",
    categorySlug: "breakfast",
    categoryName: "Breakfast",
    foodType: "VEG",
    badge: "NEW",
    isAvailable: true,
    isTodaysSpecial: false,
  },
];

export async function getMenuData(): Promise<{
  categories: MenuCategory[];
  items: MenuFoodItem[];
}> {
  if (!process.env.DATABASE_URL) {
    return { categories: staticCategories, items: staticMenuItems };
  }

  try {
    const { prisma } = await import("@/lib/prisma");

    const [dbCategories, dbItems] = await Promise.all([
      prisma.category.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.foodItem.findMany({
        where: { isAvailable: true },
        include: { category: true },
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      }),
    ]);

    if (dbCategories.length === 0 || dbItems.length === 0) {
      return { categories: staticCategories, items: staticMenuItems };
    }

    const categories: MenuCategory[] = [
      { id: "all", name: "All Items", slug: "all", icon: "all" },
      ...dbCategories.map((c) => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        icon: c.icon ?? c.slug,
      })),
    ];

    const items: MenuFoodItem[] = dbItems.map((item) => ({
      id: item.id,
      name: item.name,
      description: item.description,
      price: Number(item.price),
      image: item.image ?? menuFoodImageUrl(item.category.slug),
      categoryId: item.categoryId,
      categorySlug: item.category.slug,
      categoryName: item.category.name,
      foodType: item.foodType,
      badge: item.badge,
      isAvailable: item.isAvailable,
      isTodaysSpecial: item.isTodaysSpecial,
    }));

    return { categories, items };
  } catch {
    return { categories: staticCategories, items: staticMenuItems };
  }
}

export async function getTodaysSpecial(): Promise<MenuFoodItem | null> {
  const specials = await getTodaysSpecials();
  return specials[0] ?? null;
}

export async function getTodaysSpecials(): Promise<MenuFoodItem[]> {
  const { items } = await getMenuData();
  const dbSpecials = items.filter((item) => item.isTodaysSpecial && item.isAvailable);
  const seenNames = new Set(dbSpecials.map((item) => normalizeName(item.name)));
  const seenIds = new Set(dbSpecials.map((item) => item.id));
  const extras: MenuFoodItem[] = [];

  for (const special of landingTodaysSpecials) {
    const key = normalizeName(special.name);
    if (seenNames.has(key)) continue;

    const match = items.find((item) => {
      if (seenIds.has(item.id)) return false;
      const itemKey = normalizeName(item.name);
      return itemKey === key || itemKey.startsWith(key) || key.startsWith(itemKey);
    });

    if (match) {
      extras.push(match);
      seenIds.add(match.id);
      seenNames.add(normalizeName(match.name));
      seenNames.add(key);
      continue;
    }

    extras.push({
      id: `landing-special-${special.id}`,
      name: special.name,
      description: "Chef's pick for today.",
      price: special.price,
      image: special.image,
      categoryId: "special",
      categorySlug: "special",
      categoryName: "Today's Special",
      foodType: "NON_VEG",
      badge: "POPULAR",
      isAvailable: true,
      isTodaysSpecial: true,
    });
    seenNames.add(key);
  }

  return [...dbSpecials, ...extras];
}

function normalizeName(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}
