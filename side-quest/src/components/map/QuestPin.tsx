import { TypeIcon } from "@/components/quest/TypeIcon";
import type { QuestType } from "@/lib/quests/catalog";

type QuestPinProps = {
  type: QuestType | null;
  hearts?: boolean;
  /** 0 to 1: how far along the quest is, drawn as the white ring. */
  progress?: number;
  distance?: string;
  pulse?: boolean;
};

const RING_R = 27;
const RING_LEN = 2 * Math.PI * RING_R;
// The ring is open at the bottom, like the reference: 300 of 360 degrees.
const RING_ARC = RING_LEN * (300 / 360);

/** Navy teardrop with a pink type icon, heart badge, progress ring and distance. */
export function QuestPin({ type, hearts = true, progress = 1, distance, pulse = false }: QuestPinProps) {
  const filled = RING_ARC * Math.max(0, Math.min(1, progress));
  return (
    <div className="pointer-events-none relative flex flex-col items-center" style={{ width: 72 }}>
      <div className="relative" style={{ width: 72, height: 80 }}>
        {pulse ? <span className="absolute left-1/2 top-[36px] h-14 w-14 -translate-x-1/2 -translate-y-1/2 animate-ping rounded-full bg-pink/30 motion-reduce:hidden" /> : null}
        <svg viewBox="0 0 72 80" width="72" height="80" aria-hidden className="absolute inset-0 drop-shadow-[0_2px_3px_rgb(0_0_0/0.35)]">
          {/* progress ring around the head, open at the bottom */}
          <circle cx="36" cy="34" r={RING_R} fill="none" stroke="rgb(255 255 255 / 0.35)" strokeWidth="3.5"
            strokeDasharray={`${RING_ARC} ${RING_LEN}`} transform="rotate(120 36 34)" strokeLinecap="round" />
          <circle cx="36" cy="34" r={RING_R} fill="none" stroke="#fff" strokeWidth="3.5"
            strokeDasharray={`${filled} ${RING_LEN}`} transform="rotate(120 36 34)" strokeLinecap="round" />
          {/* teardrop */}
          <path d="M36 14c-11 0-19.5 8.4-19.5 19 0 13.5 19.5 33 19.5 33s19.5-19.5 19.5-33C55.5 22.4 47 14 36 14z" fill="#1F2344" stroke="#2C314A" strokeWidth="1.5" />
          {hearts ? (
            <path d="M58 6.6c-1.6-1.9-4.6-1.9-6.1.2-1.5-2.1-4.5-2.1-6.1-.2-1.5 1.8-1.2 4.4.5 6l5.6 5.2 5.6-5.2c1.7-1.6 2-4.2.5-6z" fill="#E87AAE" stroke="#fff" strokeWidth="1.2" />
          ) : null}
        </svg>
        <span className="absolute left-1/2 top-[34px] -translate-x-1/2 -translate-y-1/2 text-pink">
          {type ? <TypeIcon type={type} size={20} /> : <span className="block h-2.5 w-2.5 bg-pink" />}
        </span>
      </div>
      {distance ? <span className="map-label -mt-1 whitespace-nowrap text-xl leading-none">{distance}</span> : null}
    </div>
  );
}
