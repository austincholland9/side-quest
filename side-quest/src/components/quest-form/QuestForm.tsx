"use client";

import { useActionState, useMemo, useState } from "react";
import { Heart, Send } from "lucide-react";
import { createQuest, type NewQuestState } from "@/app/(app)/quests/new/actions";
import { PinPicker } from "@/components/map/PinPicker";
import { TypeIcon } from "@/components/quest/TypeIcon";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { cn } from "@/components/ui/cn";
import { MAX_HEARTS, QUEST_SIZES, SIZE_XP, type QuestSize } from "@/lib/game/rules";
import {
  KIND_LABELS,
  presetsFor,
  QUEST_KINDS,
  QUEST_TYPES,
  SIZE_LABELS,
  TYPE_LABELS,
  type Preset,
  type QuestKind,
  type QuestType,
} from "@/lib/quests/catalog";
import { DETAILS_MAX, TITLE_MAX } from "@/lib/quests/schema";

export type Person = { id: string; name: string; photo_url: string | null };

type QuestFormProps = {
  people: Person[];
  /** Pre-selects someone, for "New quest for them". */
  initialPersonId?: string;
};

const TITLE_PLACEHOLDER: Record<QuestKind, string> = {
  favor: "Buy flowers",
  together: "Board game night",
  solo: "Morning run",
};

function Label({ children, htmlFor, hint }: { children: React.ReactNode; htmlFor?: string; hint?: string }) {
  const content = (
    <>
      {children}
      {hint ? <span className="ml-2 font-sans text-sm font-semibold normal-case tracking-normal text-ink-muted">{hint}</span> : null}
    </>
  );
  return htmlFor ? (
    <label htmlFor={htmlFor} className="eyebrow block text-ink">
      {content}
    </label>
  ) : (
    <p className="eyebrow text-ink">{content}</p>
  );
}

function ErrorText({ children }: { children?: string }) {
  return children ? <p className="text-sm text-pink-soft">{children}</p> : null;
}

/** Converts a datetime-local value (phone's time zone) to an ISO string. */
function toIso(local: string): string {
  if (!local) return "";
  const date = new Date(local);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString();
}

export function QuestForm({ people, initialPersonId }: QuestFormProps) {
  const [state, action, pending] = useActionState<NewQuestState, FormData>(createQuest, {});
  const errors = state.errors ?? {};

  const [kind, setKind] = useState<QuestKind>("favor");
  const [title, setTitle] = useState("");
  const [type, setType] = useState<QuestType | null>(null);
  const [size, setSize] = useState<QuestSize>("standard");
  const [hearts, setHearts] = useState(1);
  const [memberIds, setMemberIds] = useState<string[]>(initialPersonId ? [initialPersonId] : []);
  const [startsAtLocal, setStartsAtLocal] = useState("");
  const [presetId, setPresetId] = useState<string | null>(null);

  const presets = useMemo(() => presetsFor(kind), [kind]);

  function pickKind(next: QuestKind) {
    setKind(next);
    setPresetId(null);
    if (next === "solo") setMemberIds([]);
  }

  function applyPreset(p: Preset) {
    setPresetId(p.id);
    setTitle(p.label);
    setType(p.type);
    setSize(p.size);
  }

  function toggleMember(id: string) {
    setMemberIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));
  }

  const hasPeople = kind !== "solo";

  return (
    <form action={action} className="space-y-7" noValidate>
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="type" value={type ?? ""} />
      <input type="hidden" name="size" value={size} />
      <input type="hidden" name="hearts" value={hasPeople ? hearts : ""} />
      <input type="hidden" name="startsAt" value={toIso(startsAtLocal)} />
      {memberIds.map((id) => (
        <input key={id} type="hidden" name="memberIds" value={id} />
      ))}

      {/* Kind */}
      <fieldset className="space-y-2">
        <legend className="eyebrow mb-2 text-ink">Kind</legend>
        <div className="grid grid-cols-3 gap-2" role="radiogroup">
          {QUEST_KINDS.map((k) => (
            <button
              key={k}
              type="button"
              role="radio"
              aria-checked={kind === k}
              onClick={() => pickKind(k)}
              className={cn(
                "min-h-tap border px-2 py-2 font-display text-lg",
                kind === k ? "border-pink bg-pink-deep text-ink" : "border-field-line bg-field text-ink-muted",
              )}
            >
              {KIND_LABELS[k].label}
            </button>
          ))}
        </div>
        <p className="text-sm text-ink-muted">{KIND_LABELS[kind].hint}</p>
      </fieldset>

      {/* Title and presets */}
      <div className="space-y-3">
        <Label htmlFor="title">Quest</Label>
        <input
          id="title"
          name="title"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            setPresetId(null);
          }}
          maxLength={TITLE_MAX}
          placeholder={TITLE_PLACEHOLDER[kind]}
          aria-invalid={errors.title ? true : undefined}
          className="block h-12 w-full border border-field-line bg-field px-4 text-ink placeholder:text-ink-muted focus:border-pink focus:outline-none"
        />
        <ErrorText>{errors.title}</ErrorText>
        {presets.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {presets.map((p) => (
              <button
                key={p.id}
                type="button"
                aria-pressed={presetId === p.id}
                onClick={() => applyPreset(p)}
                className={cn(
                  "inline-flex min-h-tap items-center gap-2 border px-3 text-[15px]",
                  presetId === p.id ? "border-pink bg-pink-deep text-ink" : "border-field-line bg-field text-ink",
                )}
              >
                <TypeIcon type={p.type} size={16} />
                {p.label}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {/* Details */}
      <div className="space-y-2">
        <Label htmlFor="details" hint="optional">
          Quest details
        </Label>
        <textarea
          id="details"
          name="details"
          rows={3}
          maxLength={DETAILS_MAX}
          placeholder="Have some flowers delivered to the house."
          className="block w-full resize-y border border-field-line bg-field px-4 py-3 text-ink placeholder:text-ink-muted focus:border-pink focus:outline-none"
        />
        <ErrorText>{errors.details}</ErrorText>
      </div>

      {/* Type */}
      <fieldset className="space-y-2">
        <legend className="eyebrow mb-2 text-ink">Type</legend>
        <div className="grid grid-cols-8 gap-1.5" role="radiogroup">
          {QUEST_TYPES.map((t) => (
            <button
              key={t}
              type="button"
              role="radio"
              aria-checked={type === t}
              aria-label={TYPE_LABELS[t]}
              title={TYPE_LABELS[t]}
              onClick={() => setType(t)}
              className={cn(
                "flex aspect-square min-h-tap items-center justify-center border",
                type === t ? "border-pink bg-pink-deep text-pink" : "border-field-line bg-panel-deep text-ink-muted",
              )}
            >
              <TypeIcon type={t} size={20} />
            </button>
          ))}
        </div>
        <p className="text-sm text-ink-muted">{type ? TYPE_LABELS[type] : "Pick one"}</p>
        <ErrorText>{errors.type}</ErrorText>
      </fieldset>

      {/* Pin */}
      <PinPicker type={type} required={kind !== "solo"} error={errors.lat} />

      {/* Size */}
      <fieldset className="space-y-2">
        <legend className="eyebrow mb-2 text-ink">Size</legend>
        <div className="grid grid-cols-4 gap-2" role="radiogroup">
          {QUEST_SIZES.map((s) => (
            <button
              key={s}
              type="button"
              role="radio"
              aria-checked={size === s}
              onClick={() => setSize(s)}
              className={cn(
                "flex min-h-14 flex-col items-center justify-center border",
                size === s ? "border-pink bg-pink-deep" : "border-field-line bg-field",
              )}
            >
              <span className="font-display text-base">{SIZE_LABELS[s]}</span>
              <span className={cn("text-xs", size === s ? "text-pink-soft" : "text-ink-muted")}>+{SIZE_XP[s]} XP</span>
            </button>
          ))}
        </div>
      </fieldset>

      {hasPeople ? (
        <>
          {/* Hearts */}
          <fieldset className="space-y-2">
            <legend className="eyebrow mb-2 text-ink">Hearts</legend>
            <div className="flex gap-2" role="radiogroup">
              {Array.from({ length: MAX_HEARTS }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  type="button"
                  role="radio"
                  aria-checked={hearts === n}
                  aria-label={`${n} ${n === 1 ? "heart" : "hearts"}`}
                  onClick={() => setHearts(n)}
                  className={cn(
                    "flex min-h-tap min-w-tap items-center justify-center gap-0.5 border px-3",
                    hearts === n ? "border-pink bg-pink-deep" : "border-field-line bg-field",
                  )}
                >
                  {Array.from({ length: n }, (_, i) => (
                    <Heart key={i} aria-hidden size={16} className={hearts === n ? "fill-pink text-pink" : "text-ink-muted"} />
                  ))}
                </button>
              ))}
            </div>
            <ErrorText>{errors.hearts}</ErrorText>
          </fieldset>

          {/* People */}
          <fieldset className="space-y-2">
            <legend className="eyebrow mb-2 text-ink">{kind === "favor" ? "Who is this for?" : "Who's in?"}</legend>
            {people.length > 0 ? (
              <ul className="space-y-2">
                {people.map((p) => {
                  const on = memberIds.includes(p.id);
                  return (
                    <li key={p.id}>
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={on}
                        onClick={() => toggleMember(p.id)}
                        className={cn(
                          "flex min-h-14 w-full items-center gap-3 border px-3 text-left",
                          on ? "border-pink bg-pink-deep" : "border-field-line bg-field",
                        )}
                      >
                        <Avatar name={p.name} photoUrl={p.photo_url} size={36} />
                        <span className="flex-1 font-display text-lg">{p.name}</span>
                        <span
                          aria-hidden
                          className={cn("h-5 w-5 border-2", on ? "border-pink bg-pink" : "border-field-line")}
                        />
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : null}
            <p className="text-sm text-ink-muted">
              {people.length > 0
                ? "Anyone new can join from the link you share next."
                : "You'll get a link to share next. Anyone who opens it can join."}
            </p>
            <ErrorText>{errors.memberIds}</ErrorText>
          </fieldset>
        </>
      ) : null}

      {/* When */}
      <div className="space-y-2">
        <Label htmlFor="startsAt" hint="optional">
          When
        </Label>
        <input
          id="startsAt"
          type="datetime-local"
          value={startsAtLocal}
          onChange={(e) => setStartsAtLocal(e.target.value)}
          className="block h-12 w-full border border-field-line bg-field px-4 text-ink [color-scheme:dark] focus:border-pink focus:outline-none"
        />
      </div>

      <div className="sticky bottom-[calc(var(--spacing-bar)+env(safe-area-inset-bottom))] -mx-4 border-t border-field-line bg-panel/95 px-4 py-3">
        <ErrorText>{errors.form ?? (errors.lat ? "Drop a pin first." : undefined)}</ErrorText>
        <Button type="submit" className="w-full" disabled={pending}>
          <Send aria-hidden size={18} strokeWidth={2.5} />
          {pending ? "Sending" : kind === "solo" ? "Start quest" : "Send quest"}
        </Button>
      </div>
    </form>
  );
}
