/**
 * Scroll memory rules for the section windows. Pure: no DOM or browser APIs.
 *
 * Each window keeps the scroll position it was left at, so returning to it
 * lands where the reviewer stopped reading rather than at the top.
 */

/**
 * Turns a remembered scroll offset into a position the window can reach now.
 * Content can grow or shrink while a window is closed, so an offset past the
 * end is pulled back to the furthest the window scrolls to, and a nonsensical
 * offset falls back to the top.
 */
export function clampScrollOffset(offset: number, maxScrollOffset: number): number {
  if (!Number.isFinite(offset) || !Number.isFinite(maxScrollOffset)) {
    return 0;
  }

  const limit = Math.max(0, Math.floor(maxScrollOffset));

  return Math.min(Math.max(0, Math.round(offset)), limit);
}
