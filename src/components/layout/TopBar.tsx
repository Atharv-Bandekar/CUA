import { X } from 'lucide-react';
import { evaluationStore } from '../../state/useEvaluationStore';

export interface TopBarProps {
  title: string;
}

/**
 * Persistent header. Clear All sits on the right as a labelled pill so it stays
 * readable on every section and on narrow windows, where a bare icon in the
 * left corner is easily lost.
 */
export function TopBar({ title }: TopBarProps) {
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
          onClick={() => {
            evaluationStore.clearAll();
          }}
          className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-panel px-3 text-[12px] font-medium whitespace-nowrap text-ink transition hover:bg-panel-raised focus-visible:ring-2 focus-visible:ring-accent/50 focus-visible:outline-none"
        >
          <X aria-hidden="true" size={13} strokeWidth={2.5} />
          Clear All
        </button>
      </div>
    </header>
  );
}
