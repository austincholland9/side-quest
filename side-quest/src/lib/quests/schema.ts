import { z } from "zod";
import { MAX_HEARTS, MIN_HEARTS, QUEST_SIZES } from "@/lib/game/rules";
import { QUEST_KINDS, QUEST_TYPES } from "./catalog";

export const TITLE_MAX = 80;
export const DETAILS_MAX = 500;
export const MAX_INVITEES = 20;

const emptyToNull = (v: unknown) => (v === "" || v === undefined ? null : v);

const coordinate = (min: number, max: number) =>
  z.preprocess(emptyToNull, z.coerce.number().min(min).max(max).nullable());

/**
 * One schema for the new quest form, used in the browser and again on the
 * server before anything is saved.
 */
export const questInputSchema = z
  .object({
    kind: z.enum(QUEST_KINDS),
    title: z
      .string()
      .trim()
      .min(1, { error: "Give the quest a name." })
      .max(TITLE_MAX, { error: `Keep the name under ${TITLE_MAX} characters.` }),
    details: z.string().trim().max(DETAILS_MAX, { error: `Keep details under ${DETAILS_MAX} characters.` }).default(""),
    type: z.enum(QUEST_TYPES, { error: "Pick a type." }),
    size: z.enum(QUEST_SIZES, { error: "Pick a size." }),
    hearts: z.preprocess(emptyToNull, z.coerce.number().int().min(MIN_HEARTS).max(MAX_HEARTS).nullable()),
    lat: coordinate(-90, 90),
    lng: coordinate(-180, 180),
    placeLabel: z.preprocess(emptyToNull, z.string().trim().max(200).nullable()),
    startsAt: z.preprocess(emptyToNull, z.iso.datetime({ offset: true }).nullable()),
    memberIds: z.array(z.uuid()).max(MAX_INVITEES, { error: `Up to ${MAX_INVITEES} people per quest.` }).default([]),
  })
  .superRefine((q, ctx) => {
    if (q.kind === "solo") {
      if (q.memberIds.length > 0) ctx.addIssue({ code: "custom", path: ["memberIds"], message: "Solo quests are just for you." });
    } else if (q.hearts === null) {
      ctx.addIssue({ code: "custom", path: ["hearts"], message: "Pick 1 to 3 hearts." });
    }
    if ((q.lat === null) !== (q.lng === null)) {
      ctx.addIssue({ code: "custom", path: ["lat"], message: "Drop the pin again." });
    } else if (q.kind !== "solo" && q.lat === null) {
      ctx.addIssue({ code: "custom", path: ["lat"], message: "Search a place or press and hold the map to drop a pin." });
    }
  })
  .transform((q) => ({ ...q, hearts: q.kind === "solo" ? null : q.hearts }));

export type QuestInput = z.infer<typeof questInputSchema>;

/** Field errors keyed by field name, first message only. */
export function fieldErrors(error: z.ZodError): Partial<Record<string, string>> {
  const out: Partial<Record<string, string>> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= issue.message;
  }
  return out;
}
