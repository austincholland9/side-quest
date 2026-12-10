/** Stand-in when the map can't load: the CSS city grid plus a short note. */
export function MapFallback({ status }: { status: "missing-keys" | "error" | "loading" }) {
  const note =
    status === "missing-keys"
      ? "Map keys aren't set up yet."
      : status === "error"
        ? "The map didn't load. Check your connection."
        : null;
  return (
    <div className="city-backdrop absolute inset-0 flex items-start justify-center p-3 pt-[calc(env(safe-area-inset-top)+12px)]" aria-hidden={!note}>
      {note ? <p className="bg-card/95 px-3 py-2 text-sm text-ink">{note}</p> : null}
    </div>
  );
}
