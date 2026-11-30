import { TASK_COMPLETION_OPTIONS, type TaskCompletionRating } from '../../domain/taskCompletion';
import { DotScale } from '../DotScale';

export interface FinalRatingTrackProps {
  value: TaskCompletionRating | '';
  onChange: (rating: TaskCompletionRating) => void;
}

export function FinalRatingTrack({ value, onChange }: FinalRatingTrackProps) {
  return (
    <DotScale
      label="Final rating"
      options={TASK_COMPLETION_OPTIONS}
      value={value}
      onChange={onChange}
    />
  );
}
