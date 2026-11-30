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
  /** 'center' for even scales, 'edges' for the two-point classification track. */
  align?: 'center' | 'edges';
}

/**
 * Horizontal line with one dot per option and the labels underneath, as used
 * for every rating in the reference screens. The selected dot is the only
 * accent-coloured element.
 */
export function DotScale<T extends string>({
  label,
  options,
  value,
  onChange,
  variant = 'radio',
  align = 'center',
}: DotScaleProps<T>) {
  const isRadio = variant === 'radio';

  return (
    <div className="mt-3.5" role={isRadio ? 'radiogroup' : 'group'} aria-label={label}>
      <div className="relative mx-1.5">
        <span aria-hidden="true" className="absolute inset-x-1 top-3 h-px bg-[#3a3a3c]" />

        <div className="relative flex items-center justify-between">
          {options.map((option) => {
            const selected = value === option.value;

            return (
              <button
                key={option.value}
                type="button"
                role={isRadio ? 'radio' : undefined}
                aria-checked={isRadio ? selected : undefined}
                aria-pressed={isRadio ? undefined : selected}
                aria-label={isRadio ? `${option.value} ${option.label}` : undefined}
                onClick={() => onChange(option.value)}
                className="flex h-6 w-6 items-center justify-center rounded-full transition focus-visible:ring-2 focus-visible:ring-accent/50 focus-visible:outline-none"
              >
                <span
                  className={
                    selected
                      ? 'h-3.5 w-3.5 rounded-full bg-accent ring-4 ring-accent/25'
                      : 'h-3 w-3 rounded-full bg-canvas ring-1 ring-[#5a5a5e]'
                  }
                />
                {isRadio ? null : <span className="sr-only">{option.label}</span>}
              </button>
            );
          })}
        </div>
      </div>

      <div
        className="mt-2.5 grid gap-1"
        style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
      >
        {options.map((option, index) => {
          const selected = value === option.value;
          const alignment =
            align === 'edges'
              ? index === 0
                ? 'text-left'
                : index === options.length - 1
                  ? 'text-right'
                  : 'text-center'
              : 'text-center';

          return (
            <span
              key={option.value}
              aria-hidden="true"
              className={`${alignment} text-[11px] leading-tight ${
                selected ? 'font-semibold text-ink' : 'text-muted'
              }`}
            >
              {option.label}
            </span>
          );
        })}
      </div>
    </div>
  );
}
