/**
 * Section scroll adapter. The only place in the app that reads or moves the
 * document scroll position, keeping one remembered offset per section window.
 */

import { clampScrollOffset } from '../domain/scrollMemory';

const rememberedOffsets = new Map<string, number>();

function currentScrollOffset(): number {
  return Number.isFinite(window.scrollY) ? window.scrollY : 0;
}

/** Stores where a section is left now, so it can be reopened there. */
export function rememberSectionScroll(section: string): void {
  rememberedOffsets.set(section, currentScrollOffset());
}

/** Moves the document to the section's remembered offset, as far as it reaches. */
export function restoreSectionScroll(section: string): void {
  const target = clampScrollOffset(
    rememberedOffsets.get(section) ?? 0,
    document.documentElement.scrollHeight - window.innerHeight,
  );

  if (Math.abs(currentScrollOffset() - target) < 1) {
    return;
  }

  window.scrollTo(0, target);
}
