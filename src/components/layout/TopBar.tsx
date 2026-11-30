import { X } from 'lucide-react';
import { evaluationStore } from '../../state/useEvaluationStore';

export interface TopBarProps {
  title: string;
}

export function TopBar({ title }: TopBarProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-line/80 bg-canvas/95 backdrop-blur">
      <div className="flex h-14 items-center justify-between gap-2 px-3">
        <button
          type="button"
          aria-label="Clear All"
          title="Clear All"
          onClick={() => {
            evaluationStore.clearAll();
          }}
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-panel text-ink transition hover:bg-panel-raised focus-visible:ring-2 focus-visible:ring-accent/50 focus-visible:outline-none"
        >
          <X aria-hidden="true" size={16} strokeWidth={2.5} />
        </button>

        <h1 className="min-w-0 truncate text-center text-[15px] font-semibold text-ink">{title}</h1>

        <span aria-hidden="true" className="h-8 w-8 shrink-0" />
      </div>
    </header>
  );
}
