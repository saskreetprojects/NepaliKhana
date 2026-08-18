import { menuFoodImageUrl } from "./assets";

export const siteConfig = {
  name: "Nepali Khana",
  nameNepali: "नेपाली खाना",
  tagline: "Authentic Home-Style Nepali Food in Dubai",
  phone: "056 772 0260",
  phoneAlt: "04 123 4567",
  whatsapp: "971567720260",
  email: "info@nepalikhana.ae",
  address: "Dubai, UAE",
  deliveryHours: "9:00 AM - 10:30 PM Everyday",
};

export const navLinks = [
  { label: "Home", href: "/" },
  { label: "Menu", href: "/menu" },
  { label: "Monthly Packages", href: "/packages" },
  { label: "About Us", href: "/about" },
  { label: "Contact Us", href: "/contact" },
];

export const dashboardNavLinks = [
  { label: "Dashboard", href: "/dashboard" },
  { label: "Menu", href: "/menu" },
  { label: "My Subscription", href: "/dashboard/subscription" },
  { label: "Monthly Packages", href: "/packages" },
  { label: "Contact Us", href: "/contact" },
];

export const features = [
  { icon: "home", title: "Home-style", subtitle: "Taste" },
  { icon: "chef", title: "Fresh Daily", subtitle: "Cooking" },
  { icon: "truck", title: "Delivery Across", subtitle: "Dubai" },
  { icon: "calendar", title: "Monthly Meal", subtitle: "Plans" },
  { icon: "wallet", title: "Affordable", subtitle: "Prices" },
  { icon: "users", title: "Nepali", subtitle: "Chefs" },
];

export const packages = [
  {
    id: 1,
    title: "Lunch + Dinner",
    titleNepali: "दिउँसो + बेलुका",
    price: 300,
    popular: true,
    color: "green",
    features: [
      "2 meals per day",
      "Dal Bhat + Curry",
      "Free delivery",
      "Flexible menu",
      "Cancel anytime",
    ],
    image: menuFoodImageUrl("dal-bhat"),
  },
  {
    id: 2,
    title: "Breakfast",
    titleNepali: "बिहानको खाजा",
    price: 150,
    popular: false,
    color: "red",
    features: [
      "1 meal per day",
      "Traditional breakfast",
      "Fresh roti & curry",
      "Free delivery",
      "Healthy start",
    ],
    image: menuFoodImageUrl("breakfast"),
  },
  {
    id: 3,
    title: "Dinner",
    titleNepali: "बेलुकाको खाना",
    price: 220,
    popular: false,
    color: "orange",
    features: [
      "1 meal per day",
      "Full Nepali dinner",
      "Dal Bhat set",
      "Free delivery",
      "Home-style cooking",
    ],
    image: menuFoodImageUrl("thakali-set"),
  },
  {
    id: 4,
    title: "Budget Dinner",
    titleNepali: "बजेट डिनर",
    price: 160,
    popular: false,
    color: "gold",
    features: [
      "1 meal per day",
      "Simple dinner set",
      "Dal Bhat basics",
      "Free delivery",
      "Best value",
    ],
    image: menuFoodImageUrl("dal-bhat"),
  },
];

export const menuCategories = [
  { name: "Dal Bhat", slug: "dal-bhat", iconKey: "dal-bhat" },
  { name: "Momo", slug: "momo", iconKey: "momo" },
  { name: "Chowmein", slug: "chowmein", iconKey: "chowmein" },
  { name: "Curry", slug: "curry", iconKey: "curry" },
  { name: "Snacks", slug: "snacks", iconKey: "snacks" },
  { name: "Drinks", slug: "drinks", iconKey: "drinks" },
  { name: "Frozen Meat", slug: "frozen-meat", iconKey: "frozen-meat" },
  { name: "Thakali Set", slug: "thakali-set", iconKey: "thakali-set" },
];

export const todaysSpecials = [
  {
    id: 1,
    name: "Dal Bhat + Chicken Curry",
    price: 22,
    image: menuFoodImageUrl("dal-bhat"),
  },
  {
    id: 2,
    name: "Momo (10 pcs)",
    price: 18,
    image: menuFoodImageUrl("momo"),
  },
  {
    id: 3,
    name: "Thakali Set",
    price: 28,
    image: menuFoodImageUrl("thakali-set"),
  },
  {
    id: 4,
    name: "Chicken Chowmein",
    price: 20,
    image: menuFoodImageUrl("chowmein"),
  },
  {
    id: 5,
    name: "Mutton Curry",
    price: 25,
    image: menuFoodImageUrl("curry"),
  },
];

export const footerLinks = {
  quick: [
    { label: "Home", href: "/" },
    { label: "Menu", href: "/menu" },
    { label: "Packages", href: "/packages" },
    { label: "About Us", href: "/about" },
    { label: "Contact", href: "/contact" },
  ],
  support: [
    { label: "FAQs", href: "/faqs" },
    { label: "Privacy Policy", href: "/privacy" },
    { label: "Terms of Service", href: "/terms" },
    { label: "Delivery Areas", href: "/delivery-areas" },
    { label: "Refund Policy", href: "/refund-policy" },
  ],
};
