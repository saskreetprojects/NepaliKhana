import "dotenv/config";
import { PrismaClient, FoodBadge, FoodType } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { getDatabaseUrl } from "../src/lib/db-url";
import { menuFoodImageUrl } from "../src/lib/assets";
import { hashPassword } from "../src/lib/auth/password";

const adapter = new PrismaPg({ connectionString: getDatabaseUrl() });
const prisma = new PrismaClient({ adapter });

const categories = [
  { name: "Dal Bhat", slug: "dal-bhat", icon: "dal-bhat", sortOrder: 1 },
  { name: "Momo", slug: "momo", icon: "momo", sortOrder: 2 },
  { name: "Curry", slug: "curry", icon: "curry", sortOrder: 3 },
  { name: "Chowmein", slug: "chowmein", icon: "chowmein", sortOrder: 4 },
  { name: "Snacks", slug: "snacks", icon: "snacks", sortOrder: 5 },
  { name: "Drinks", slug: "drinks", icon: "drinks", sortOrder: 6 },
  { name: "Frozen Meat", slug: "frozen-meat", icon: "frozen-meat", sortOrder: 7 },
  { name: "Thakali Set", slug: "thakali-set", icon: "thakali-set", sortOrder: 8 },
  { name: "Breakfast", slug: "breakfast", icon: "breakfast", sortOrder: 9 },
  { name: "Veg", slug: "veg", icon: "veg", sortOrder: 10 },
];

async function main() {
  for (const cat of categories) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: cat,
      create: cat,
    });
  }

  const cats = await prisma.category.findMany();
  const bySlug = Object.fromEntries(cats.map((c) => [c.slug, c.id]));

  const items: Array<{
    name: string;
    description: string;
    price: number;
    image: string;
    categorySlug: string;
    foodType: FoodType;
    badge: FoodBadge;
    isTodaysSpecial?: boolean;
    sortOrder: number;
  }> = [
    {
      name: "Dal Bhat (Chicken)",
      description: "Traditional rice, dal, chicken curry & sides",
      price: 18,
      image: menuFoodImageUrl("dal-bhat"),
      categorySlug: "dal-bhat",
      foodType: "NON_VEG",
      badge: "BESTSELLER",
      sortOrder: 1,
    },
    {
      name: "Dal Bhat (Mutton)",
      description: "Rice, dal, mutton curry & seasonal tarkari",
      price: 22,
      image: menuFoodImageUrl("dal-bhat"),
      categorySlug: "dal-bhat",
      foodType: "NON_VEG",
      badge: "POPULAR",
      sortOrder: 2,
    },
    {
      name: "Veg Dal Bhat",
      description: "Rice, dal, mixed veg curry & achar",
      price: 15,
      image: menuFoodImageUrl("dal-bhat"),
      categorySlug: "dal-bhat",
      foodType: "VEG",
      badge: "NONE",
      sortOrder: 3,
    },
    {
      name: "Chicken Momo (10 pcs)",
      description: "Steamed dumplings with spicy tomato chutney",
      price: 18,
      image: menuFoodImageUrl("momo"),
      categorySlug: "momo",
      foodType: "NON_VEG",
      badge: "BESTSELLER",
      sortOrder: 4,
    },
    {
      name: "Buff Momo (10 pcs)",
      description: "Classic buffalo momo, home-style recipe",
      price: 16,
      image: menuFoodImageUrl("momo"),
      categorySlug: "momo",
      foodType: "NON_VEG",
      badge: "POPULAR",
      sortOrder: 5,
    },
    {
      name: "Veg Momo (10 pcs)",
      description: "Steamed vegetable momo with chutney",
      price: 14,
      image: menuFoodImageUrl("momo"),
      categorySlug: "momo",
      foodType: "VEG",
      badge: "NONE",
      sortOrder: 6,
    },
    {
      name: "Chicken Curry",
      description: "Rich Nepali-style chicken curry",
      price: 20,
      image: menuFoodImageUrl("curry"),
      categorySlug: "curry",
      foodType: "NON_VEG",
      badge: "NONE",
      sortOrder: 7,
    },
    {
      name: "Mutton Curry Set",
      description: "Slow-cooked mutton curry with rice",
      price: 25,
      image: menuFoodImageUrl("curry"),
      categorySlug: "curry",
      foodType: "NON_VEG",
      badge: "NONE",
      isTodaysSpecial: true,
      sortOrder: 8,
    },
    {
      name: "Chicken Chowmein",
      description: "Stir-fried noodles with chicken & vegetables",
      price: 20,
      image: menuFoodImageUrl("chowmein"),
      categorySlug: "chowmein",
      foodType: "NON_VEG",
      badge: "POPULAR",
      sortOrder: 9,
    },
    {
      name: "Veg Chowmein",
      description: "Classic Nepali-style veg noodles",
      price: 16,
      image: menuFoodImageUrl("chowmein"),
      categorySlug: "chowmein",
      foodType: "VEG",
      badge: "NONE",
      sortOrder: 10,
    },
    {
      name: "Sekuwa",
      description: "Grilled marinated meat with spices",
      price: 24,
      image: menuFoodImageUrl("snacks"),
      categorySlug: "snacks",
      foodType: "NON_VEG",
      badge: "NEW",
      sortOrder: 11,
    },
    {
      name: "Thakali Set",
      description: "Full Thakali thali with dal, rice & curries",
      price: 28,
      image: menuFoodImageUrl("thakali-set"),
      categorySlug: "thakali-set",
      foodType: "NON_VEG",
      badge: "BESTSELLER",
      sortOrder: 12,
    },
    {
      name: "Masala Chiya",
      description: "Traditional Nepali spiced milk tea",
      price: 5,
      image: menuFoodImageUrl("drinks"),
      categorySlug: "drinks",
      foodType: "VEG",
      badge: "NONE",
      sortOrder: 13,
    },
    {
      name: "Lassi",
      description: "Sweet or salted yogurt drink",
      price: 8,
      image: menuFoodImageUrl("drinks"),
      categorySlug: "drinks",
      foodType: "VEG",
      badge: "NONE",
      sortOrder: 14,
    },
    {
      name: "Frozen Chicken (1 kg)",
      description: "Fresh frozen chicken for home cooking",
      price: 28,
      image: menuFoodImageUrl("frozen-meat"),
      categorySlug: "frozen-meat",
      foodType: "NON_VEG",
      badge: "NONE",
      sortOrder: 15,
    },
    {
      name: "Aloo Paratha Set",
      description: "Stuffed paratha with pickle & curd",
      price: 12,
      image: menuFoodImageUrl("breakfast"),
      categorySlug: "breakfast",
      foodType: "VEG",
      badge: "NEW",
      sortOrder: 16,
    },
    {
      name: "Mixed Veg Curry",
      description: "Seasonal vegetables in Nepali spices",
      price: 14,
      image: menuFoodImageUrl("veg"),
      categorySlug: "veg",
      foodType: "VEG",
      badge: "NONE",
      sortOrder: 17,
    },
  ];

  for (const item of items) {
    const categoryId = bySlug[item.categorySlug];
    if (!categoryId) continue;

    const existing = await prisma.foodItem.findFirst({
      where: { name: item.name, categoryId },
    });

    const data = {
      name: item.name,
      description: item.description,
      price: item.price,
      image: item.image,
      categoryId,
      foodType: item.foodType,
      badge: item.badge,
      isTodaysSpecial: item.isTodaysSpecial ?? false,
      sortOrder: item.sortOrder,
    };

    if (existing) {
      await prisma.foodItem.update({ where: { id: existing.id }, data });
    } else {
      await prisma.foodItem.create({ data });
    }
  }

  const adminPasswordHash = await hashPassword("Admin123!");
  await prisma.user.upsert({
    where: { email: "admin@nepalikhana.com" },
    update: {
      name: "Admin",
      passwordHash: adminPasswordHash,
      role: "ADMIN",
      emailVerified: new Date(),
    },
    create: {
      email: "admin@nepalikhana.com",
      name: "Admin",
      passwordHash: adminPasswordHash,
      role: "ADMIN",
      emailVerified: new Date(),
    },
  });

  console.log("Seed completed successfully.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
