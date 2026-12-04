/** Marks a single empty field as required, beside its label. */
export function RequiredBadge() {
  return (
    <span className="rounded-full bg-warn/15 px-2 py-0.5 text-[11px] leading-none font-semibold text-warn">
      Required
    </span>
  );
}
