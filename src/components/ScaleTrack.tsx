import type { RatingOption } from '../domain/ratingOptions';
import { DotScale } from './DotScale';

export interface ScaleTrackProps<T extends string> {
  /** Accessible name for the radio group. */
  label: string;
  options: readonly RatingOption<T>[];
  value: T | '';
  onChange: (value: T) => void;
}

/** Rating track shared by the factuality and response sections. */
export function ScaleTrack<T extends string>({
  label,
  options,
  value,
  onChange,
}: ScaleTrackProps<T>) {
  return <DotScale label={label} options={options} value={value} onChange={onChange} />;
}
