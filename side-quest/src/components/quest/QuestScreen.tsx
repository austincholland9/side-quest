"use client";

import { useEffect, useState } from "react";
import { LocateFixed, Navigation, Share2 } from "lucide-react";
import { MapFallback } from "@/components/map/MapFallback";
import { QuestPin } from "@/components/map/QuestPin";
import { useGoogleMap } from "@/components/map/useGoogleMap";
import { useMarker } from "@/components/map/useMarker";
import { Button, buttonClasses } from "@/components/ui/Button";
import { APP_NAME } from "@/config/app";
import { useLocation } from "@/hooks/useLocation";
import { useRefetch } from "@/hooks/useRefetch";
import { distanceMiles, formatDistance } from "@/lib/geo/distance";
import { questShareText } from "@/lib/invites/copy";
import { directionsUrl } from "@/lib/maps/links";
import { KIND_LABELS } from "@/lib/quests/catalog";
import { shareLink } from "@/lib/share";
import type { QuestView } from "@/lib/quests/load";
import { MemberList } from "./MemberList";
import { QuestCard } from "./QuestCard";

type QuestScreenProps = {
  view: QuestView;
  viewerId: string;
  /** Full share URL, for the host only. */
  shareUrl: string | null;
  justSent: boolean;
};

export function QuestScreen({ view, viewerId, shareUrl, justSent }: QuestScreenProps) {
  useRefetch();
  const { quest, host, members } = view;
  const pin = quest.lat !== null && quest.lng !== null ? { lat: quest.lat, lng: quest.lng } : null;
  const isHost = viewerId === quest.host_id;
  const me = members.find((m) => m.user_id === viewerId);

  const { containerRef, state } = useGoogleMap(pin);
  const map = state.status === "ready" ? state.map : null;
  const { location, request } = useLocation();

  const distance =
    pin && location.status === "on" ? formatDistance(distanceMiles(location.position, pin)) : undefined;

  // Progress ring: share of invitees who have done (or been rewarded for) it.
  const finished = members.filter((m) => m.status === "done" || m.status === "rewarded").length;
  const progress = members.length ? finished / members.length : 0;

  useMarker(map, pin, <QuestPin type={quest.type} hearts={Boolean(quest.hearts)} progress={progress} distance={distance} pulse />, quest.title);

  // Keep the pin in the upper part of the screen, above the card.
  useEffect(() => {
    if (map && pin) map.panBy(0, 140);
    // Run once when the map is ready.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map]);

  const [shareNote, setShareNote] = useState<string | null>(justSent && shareUrl ? "Quest saved. Now send the link." : null);

  async function share() {
    if (!shareUrl) return;
    const outcome = await shareLink({
      title: APP_NAME,
      text: questShareText(host.name || "A friend", quest.title, members.length || 1),
      url: shareUrl,
    });
    setShareNote(
      outcome === "copied" ? "Link copied. Paste it in a text." : outcome === "failed" ? shareUrl : null,
    );
  }

  const tag = isHost ? KIND_LABELS[quest.kind].label : me?.status === "invited" ? "New quest" : KIND_LABELS[quest.kind].label;

  return (
    <div className="relative flex flex-1 flex-col">
      {/* Map fills the screen behind the card */}
      <div className="fixed inset-0 -z-0" onContextMenu={(e) => e.preventDefault()}>
        <div ref={containerRef} className="absolute inset-0" />
        {state.status !== "ready" ? <MapFallback status={state.status} /> : null}
      </div>

      <div className="relative z-10 mt-auto space-y-3 px-4 pb-4 pt-[calc(env(safe-area-inset-top)+12px)]">
        {pin && location.status !== "on" ? (
          <div className="flex items-center gap-3 bg-card/95 px-3 py-2 text-sm text-ink">
            <LocateFixed aria-hidden size={18} className="shrink-0 text-pink" />
            <span className="flex-1">
              {location.status === "off" ? "Turn on location to see how far away this is." : "See how far away this is."}
            </span>
            {location.status === "unknown" ? (
              <Button variant="outline" className="min-h-tap whitespace-nowrap px-3 text-base" onClick={request}>
                Show distance
              </Button>
            ) : null}
          </div>
        ) : null}

        <div className="motion-safe:animate-[card-in_280ms_ease-out]">
          <QuestCard quest={quest} host={host} tag={tag}>
            <div className="mt-5 flex flex-wrap gap-3">
              {isHost && shareUrl ? (
                <Button onClick={share} className="flex-1 whitespace-nowrap">
                  <Share2 aria-hidden size={18} strokeWidth={2.5} />
                  Share quest
                </Button>
              ) : null}
              {pin ? (
                <a
                  href={directionsUrl(pin)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonClasses(isHost && shareUrl ? "outline" : "primary", "flex-1 whitespace-nowrap")}
                >
                  <Navigation aria-hidden size={18} strokeWidth={2.5} />
                  Directions
                </a>
              ) : null}
            </div>
            <hr className="mt-5 border-field-line" />
            <div className="mt-4">
              <MemberList view={view} />
            </div>
            {shareNote ? (
              <p role="status" className="mt-3 break-all text-sm text-ink-muted">
                {shareNote}
              </p>
            ) : null}
          </QuestCard>
        </div>
      </div>
    </div>
  );
}
