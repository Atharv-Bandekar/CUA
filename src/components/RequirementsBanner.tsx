import { pluralize } from '../domain/format';
import type { RequiredField } from '../domain/validation';

export interface RequirementsBannerProps {
  /** Empty fields in the current section, in the order they appear on screen. */
  missing: readonly RequiredField[];
}

/**
 * Checklist shown at the top of a section: every field that still has to be
 * filled before the section is complete. Nothing renders once all are done.
 */
export function RequirementsBanner({ missing }: RequirementsBannerProps) {
  if (missing.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="Required fields"
      className="rounded-[14px] bg-warn/10 px-3.5 py-3 ring-1 ring-warn/30"
    >
      <p className="text-[12px] leading-tight font-semibold text-warn">
        {pluralize(missing.length, 'required field')} still to fill
      </p>

      <ul className="mt-2 flex flex-wrap gap-1.5">
        {missing.map((field) => (
          <li
            key={field.id}
            className="rounded-full bg-warn/15 px-2 py-0.5 text-[11px] leading-tight font-medium text-warn"
          >
            {field.label}
          </li>
        ))}
      </ul>
    </section>
  );
}
