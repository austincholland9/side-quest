/**
 * Game rules from the spec. Reward and level math lives in this one pure
 * module (Milestone 2 adds the reward calculations here).
 */

export const QUEST_SIZES = ["quick", "standard", "big", "epic"] as const;
export type QuestSize = (typeof QUEST_SIZES)[number];

export const SIZE_XP: Record<QuestSize, number> = {
  quick: 10,
  standard: 25,
  big: 50,
  epic: 100,
};

export const MIN_HEARTS = 1;
export const MAX_HEARTS = 3;

export function xpForSize(size: QuestSize): number {
  return SIZE_XP[size];
}
