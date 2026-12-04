import { TriangleAlert, X } from 'lucide-react';
import { useState } from 'react';
import { evaluationStore } from '../../state/useEvaluationStore';

export interface TopBarProps {
  title: string;
}

/**
 * Persistent header. Clear All sits on the right as a labelled pill so it stays
 * readable on every section and on narrow windows, where a bare icon in the
 * left corner is easily lost. Pressing it opens a confirmation row below the
 * title, so a stray tap never wipes the worksheet.
 */
export function TopBar({ title }: TopBarProps) {
  const [confirming, setConfirming] = useState(false);

  return (
    <header className="sticky top-0 z-20 border-b border-line/80 bg-canvas/95 backdrop-blur">
      <div className="flex h-14 items-center gap-2 px-3">
        <span aria-hidden="true" className="h-8 w-8 shrink-0" />

        <h1 className="min-w-0 flex-1 truncate text-center text-[15px] font-semibold text-ink">
          {title}
        </h1>

        <button
          type="button"
          aria-label="Clear All"
          title="Clear All"
          onClick={() => setConfirming(true)}
          className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-panel px-3 text-[12px] font-medium whitespace-nowrap text-ink transition hover:bg-panel-raised focus-visible:ring-2 focus-visible:ring-accent/50 focus-visible:outline-none"
        >
          <X aria-hidden="true" size={13} strokeWidth={2.5} />
          Clear All
        </button>
      </div>

      {confirming ? (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line/60 px-3 py-2">
          <span className="min-w-0 text-[12px] leading-tight text-warn">
            Clear every filled field?
          </span>

          <span className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                evaluationStore.clearAll();
                setConfirming(false);
              }}
              className="inline-flex h-8 items-center gap-1.5 rounded-full bg-warn/15 px-3 text-[12px] font-semibold whitespace-nowrap text-warn ring-1 ring-warn/50 transition hover:bg-warn/25 focus-visible:ring-2 focus-visible:ring-accent/50 focus-visible:outline-none"
            >
              <TriangleAlert aria-hidden="true" size={13} strokeWidth={2.5} />
              Clear anyway
            </button>
            <button
              type="button"
              onClick={() => setConfirming(false)}
              className="inline-flex h-8 items-center rounded-full bg-panel px-3 text-[12px] font-medium whitespace-nowrap text-ink transition hover:bg-panel-raised focus-visible:ring-2 focus-visible:ring-accent/50 focus-visible:outline-none"
            >
              Cancel
            </button>
          </span>
        </div>
      ) : null}
    </header>
  );
}
