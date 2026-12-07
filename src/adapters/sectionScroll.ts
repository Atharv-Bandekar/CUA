/**
 * Section scroll adapter. The only place in the app that reads or moves the
 * document scroll position, keeping one remembered offset per section window.
 */

import { clampScrollOffset } from '../domain/scrollMemory';

const rememberedOffsets = new Map<string, number>();

function getWindow(): Window | null {
  if (typeof window === 'undefined') {
    return null;
  }

  return window;
}

/** Vertical offset of the document right now, or 0 when it cannot be read. */
export function currentScrollOffset(): number {
  const view = getWindow();

  if (view === null) {
    return 0;
  }

  return Number.isFinite(view.scrollY) ? view.scrollY : 0;
}

/** Stores where a section was left, so it can be reopened there. */
export function rememberSectionScroll(section: string, offset: number): void {
  rememberedOffsets.set(section, clampScrollOffset(offset, Number.MAX_SAFE_INTEGER));
}

/** The offset stored for a section; a section never visited sits at the top. */
export function recallSectionScroll(section: string): number {
  return rememberedOffsets.get(section) ?? 0;
}

function maxScrollOffset(view: Window): number {
  const root = view.document.documentElement;

  return Math.max(0, root.scrollHeight - view.innerHeight);
}

/** Moves the document to the section's remembered offset, as far as it reaches. */
export function restoreSectionScroll(section: string): void {
  const view = getWindow();

  if (view === null) {
    return;
  }

  const target = clampScrollOffset(recallSectionScroll(section), maxScrollOffset(view));

  if (Math.abs(currentScrollOffset() - target) < 1) {
    return;
  }

  try {
    view.scrollTo(0, target);
  } catch {
    view.document.documentElement.scrollTop = target;
  }
}
