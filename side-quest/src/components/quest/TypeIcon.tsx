import { Car, CircleDollarSign, Footprints, Gift, Heart, House, Shirt, Utensils, type LucideProps } from "lucide-react";
import type { QuestType } from "@/lib/quests/catalog";

const ICONS = {
  errand: CircleDollarSign,
  fitness: Footprints,
  ride: Car,
  laundry: Shirt,
  food: Utensils,
  social: Heart,
  gift: Gift,
  home: House,
} satisfies Record<QuestType, unknown>;

export function TypeIcon({ type, ...props }: { type: QuestType } & LucideProps) {
  const Icon = ICONS[type];
  return <Icon aria-hidden strokeWidth={2} {...props} />;
}
