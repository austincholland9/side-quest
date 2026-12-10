/**
 * Press-and-hold detection, independent of the map so it can be tested.
 * A press fires after `holdMs` unless the finger moves more than `slopPx`
 * or lifts first.
 */
export type Point = { x: number; y: number };

export class LongPress<T> {
  private timer: ReturnType<typeof setTimeout> | null = null;
  private origin: Point | null = null;

  constructor(
    private readonly onFire: (payload: T) => void,
    private readonly holdMs = 500,
    private readonly slopPx = 10,
  ) {}

  start(point: Point, payload: T) {
    this.cancel();
    this.origin = point;
    this.timer = setTimeout(() => {
      this.timer = null;
      this.origin = null;
      this.onFire(payload);
    }, this.holdMs);
  }

  move(point: Point) {
    if (!this.origin) return;
    if (Math.hypot(point.x - this.origin.x, point.y - this.origin.y) > this.slopPx) this.cancel();
  }

  cancel() {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
    this.origin = null;
  }

  get pending() {
    return this.timer !== null;
  }
}
