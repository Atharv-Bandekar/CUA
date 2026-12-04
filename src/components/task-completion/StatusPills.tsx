import { TASK_COMPLETION_STATUSES, type TaskCompletionRating } from '../../domain/taskCompletion';

export interface StatusPillsProps {
  label: string;
  value: TaskCompletionRating | '';
  onChange: (rating: TaskCompletionRating) => void;
}

export function StatusPills({ label, value, onChange }: StatusPillsProps) {
  return (
    <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={label}>
      {TASK_COMPLETION_STATUSES.map((pill) => {
        const selected = value === pill.value;

        return (
          <button
            key={pill.value}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(pill.value)}
            className={`status-pill ${
              selected
                ? 'bg-panel-raised text-ink'
                : 'bg-panel-raised/60 text-muted hover:text-ink'
            }`}
          >
            {pill.label}
          </button>
        );
      })}
    </div>
  );
}
