// Bump `version` when replacing files in /public/images/
// After replacing the logo, regenerate app icons: npm run icons
export const brandAssets = {
  logo: {
    src: "/images/nepalikhana-logo.png",
    version: "5",
  },
  hero: {
    src: "/images/heroimg.png",
    version: "1",
  },
  packagesBg: {
    src: "/images/packages-bg.png",
    version: "1",
  },
  footerBg: {
    src: "/images/footer-bg.png",
    version: "1",
  },
} as const;

export const menuCategoryAssets = {
  "dal-bhat": { src: "/images/dalbhat.jpg", version: "1" },
  momo: { src: "/images/momo.jpeg", version: "1" },
  chowmein: { src: "/images/chowmin.png", version: "1" },
  curry: { src: "/images/curry.jpg", version: "1" },
  snacks: { src: "/images/snacks.png", version: "1" },
  drinks: { src: "/images/drinks.jpg", version: "1" },
  "frozen-meat": { src: "/images/frozenmeat.jpg", version: "1" },
  "thakali-set": { src: "/images/thakaliset.png", version: "1" },
  breakfast: { src: "/images/dalbhat.jpg", version: "1" },
  veg: { src: "/images/curry.jpg", version: "1" },
} as const;

export function assetUrl(path: string, version: string) {
  return `${path}?v=${version}`;
}

export const logoUrl = assetUrl(brandAssets.logo.src, brandAssets.logo.version);

export const packagesBgUrl = assetUrl(
  brandAssets.packagesBg.src,
  brandAssets.packagesBg.version,
);

export const footerBgUrl = assetUrl(
  brandAssets.footerBg.src,
  brandAssets.footerBg.version,
);

export function menuCategoryImageUrl(slug: string): string | null {
  const asset = menuCategoryAssets[slug as keyof typeof menuCategoryAssets];
  if (!asset) return null;
  return assetUrl(asset.src, asset.version);
}

export function menuFoodImageUrl(categorySlug: string): string {
  return (
    menuCategoryImageUrl(categorySlug) ??
    menuCategoryImageUrl("dal-bhat") ??
    "/images/dalbhat.jpg"
  );
}
