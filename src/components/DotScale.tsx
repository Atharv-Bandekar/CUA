import type { RatingOption } from '../domain/ratingOptions';

export interface DotScaleProps<T extends string> {
  /** Accessible name for the track. */
  label: string;
  options: readonly RatingOption<T>[];
  value: T | '';
  onChange: (value: T) => void;
  /**
   * 'radio' exposes an ARIA radiogroup of radios (final ratings);
   * 'pressed' exposes a group of toggle buttons whose visible label is the name
   * (claim accuracy and classification).
   */
  variant?: 'radio' | 'pressed';
}

/**
 * Horizontal line with one dot per option and that option's label directly
 * beneath it, as used for every rating in the reference screens. Each option is
 * its own grid cell, so a label stays centred on its own dot however the text
 * wraps. The selected dot fills solid white.
 */
export function DotScale<T extends string>({
  label,
  options,
  value,
  onChange,
  variant = 'radio',
}: DotScaleProps<T>) {
  const isRadio = variant === 'radio';
  // The line joins the centres of the first and last cells.
  const lineInset = `calc(50% / ${options.length})`;

  return (
    <div className="mt-3.5" role={isRadio ? 'radiogroup' : 'group'} aria-label={label}>
      <div
        className="relative grid"
        style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
      >
        <span
          aria-hidden="true"
          className="absolute top-3 h-px bg-[#3a3a3c]"
          style={{ left: lineInset, right: lineInset }}
        />

        {options.map((option) => {
          const selected = value === option.value;

          return (
            <div key={option.value} className="flex min-w-0 flex-col items-center">
              <button
                type="button"
                role={isRadio ? 'radio' : undefined}
                aria-checked={isRadio ? selected : undefined}
                aria-pressed={isRadio ? undefined : selected}
                aria-label={isRadio ? `${option.value} ${option.label}` : undefined}
                onClick={() => onChange(option.value)}
                className="relative flex h-6 w-6 items-center justify-center rounded-full transition focus-visible:ring-2 focus-visible:ring-accent/50 focus-visible:outline-none"
              >
                <span
                  className={
                    selected
                      ? 'h-3.5 w-3.5 rounded-full bg-ink ring-4 ring-ink/20'
                      : 'h-3 w-3 rounded-full bg-canvas ring-1 ring-[#5a5a5e]'
                  }
                />
                {isRadio ? null : <span className="sr-only">{option.label}</span>}
              </button>

              <span
                aria-hidden="true"
                className={`mt-2.5 w-full break-words px-1 text-center text-[11px] leading-tight ${
                  selected ? 'font-semibold text-ink' : 'text-muted'
                }`}
              >
                {option.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
