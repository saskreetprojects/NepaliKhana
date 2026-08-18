import {
  LayoutGrid,
  Wheat,
  CircleDot,
  Flame,
  Waves,
  Cookie,
  Coffee,
  Snowflake,
  UtensilsCrossed,
  Sunrise,
  Leaf,
  type LucideIcon,
} from "lucide-react";

export const categoryIconMap: Record<string, LucideIcon> = {
  all: LayoutGrid,
  "dal-bhat": Wheat,
  momo: CircleDot,
  curry: Flame,
  chowmein: Waves,
  snacks: Cookie,
  drinks: Coffee,
  "frozen-meat": Snowflake,
  "thakali-set": UtensilsCrossed,
  breakfast: Sunrise,
  veg: Leaf,
};

type CategoryIconProps = {
  iconKey: string;
  className?: string;
};

export function CategoryIcon({ iconKey, className }: CategoryIconProps) {
  const Icon = categoryIconMap[iconKey] ?? UtensilsCrossed;
  return <Icon className={className} aria-hidden />;
}
