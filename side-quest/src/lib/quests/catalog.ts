import type { QuestSize } from "@/lib/game/rules";

export const QUEST_KINDS = ["favor", "together", "solo"] as const;
export type QuestKind = (typeof QUEST_KINDS)[number];

export const QUEST_TYPES = ["errand", "fitness", "ride", "laundry", "food", "social", "gift", "home"] as const;
export type QuestType = (typeof QUEST_TYPES)[number];

export const KIND_LABELS: Record<QuestKind, { label: string; hint: string }> = {
  favor: { label: "Favor", hint: "Someone does this for you" },
  together: { label: "Together", hint: "Do it with your people" },
  solo: { label: "Solo", hint: "A quest just for you" },
};

export const TYPE_LABELS: Record<QuestType, string> = {
  errand: "Errand",
  fitness: "Fitness",
  ride: "Ride",
  laundry: "Laundry",
  food: "Food",
  social: "Social",
  gift: "Gift",
  home: "Home",
};

export const SIZE_LABELS: Record<QuestSize, string> = {
  quick: "Quick",
  standard: "Standard",
  big: "Big",
  epic: "Epic",
};

export type Preset = { id: string; label: string; kind: QuestKind; type: QuestType; size: QuestSize };

/** Presets fill in title, type and size. The host can change any of them. */
export const PRESETS: readonly Preset[] = [
  { id: "flowers", label: "Flowers", kind: "favor", type: "gift", size: "quick" },
  { id: "coffee", label: "Coffee", kind: "favor", type: "food", size: "quick" },
  { id: "dessert", label: "Dessert", kind: "favor", type: "food", size: "quick" },
  { id: "pick-me-up", label: "Pick me up", kind: "favor", type: "ride", size: "standard" },
  { id: "groceries", label: "Groceries", kind: "favor", type: "errand", size: "standard" },
  { id: "dry-cleaning", label: "Dry cleaning", kind: "favor", type: "laundry", size: "quick" },
  { id: "dinner", label: "Dinner", kind: "together", type: "food", size: "standard" },
  { id: "date-night", label: "Date night", kind: "together", type: "social", size: "big" },
  { id: "board-game-night", label: "Board game night", kind: "together", type: "social", size: "standard" },
  { id: "walk", label: "Walk", kind: "together", type: "fitness", size: "quick" },
  { id: "workout", label: "Workout", kind: "together", type: "fitness", size: "standard" },
  { id: "build-furniture", label: "Build furniture", kind: "together", type: "home", size: "big" },
];

export function presetsFor(kind: QuestKind): Preset[] {
  return PRESETS.filter((p) => p.kind === kind);
}
