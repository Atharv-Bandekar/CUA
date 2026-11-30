import { useEffect, useRef } from 'react';
import { SECTIONS, type SectionId } from './navigation';

export interface MobileNavProps {
  activeSection: SectionId;
  onSelect: (section: SectionId) => void;
}

/**
 * Narrow-window tab strip. It scrolls horizontally, with a visible scrollbar so
 * the tabs beyond the window edge (Account Factuality, Response Experience,
 * Final Summary) can be dragged into view.
 */
export function MobileNav({ activeSection, onSelect }: MobileNavProps) {
  const stripRef = useRef<HTMLElement | null>(null);
  const activeRef = useRef<HTMLButtonElement | null>(null);

  // Centre the selected tab inside the strip, so choosing a tab that sits past
  // the window edge keeps the strip where the reader left it.
  useEffect(() => {
    const strip = stripRef.current;
    const button = activeRef.current;

    if (strip === null || button === null) {
      return;
    }

    const centred = button.offsetLeft - (strip.clientWidth - button.offsetWidth) / 2;
    strip.scrollLeft = Math.max(0, centred);
  }, [activeSection]);

  return (
    <nav
      ref={stripRef}
      className="tab-strip sticky top-14 z-10 border-b border-line/80 bg-canvas px-3 py-2 pb-1.5 md:hidden"
      aria-label="Sections"
    >
      {SECTIONS.map((section) => {
        const Icon = section.icon;
        const active = section.id === activeSection;

        return (
          <button
            key={section.id}
            ref={active ? activeRef : null}
            type="button"
            onClick={() => onSelect(section.id)}
            aria-current={active ? 'page' : undefined}
            className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-medium whitespace-nowrap transition focus-visible:ring-2 focus-visible:ring-accent/40 focus-visible:outline-none ${
              active
                ? 'bg-panel-raised text-ink'
                : 'text-muted hover:bg-panel hover:text-ink'
            }`}
          >
            <Icon aria-hidden="true" size={12} className={active ? 'text-accent' : 'text-muted'} />
            {section.label}
          </button>
        );
      })}
    </nav>
  );
}
