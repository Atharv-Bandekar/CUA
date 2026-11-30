import { Plus } from 'lucide-react';
import {
  RESPONSE_EXPERIENCE_OPTIONS,
  formatResponseExperience,
  responseExperienceJustificationForRating,
  type ResponseExperiencePoint,
  type ResponseExperienceState,
} from '../../domain/responseExperience';
import { evaluationStore, useEvaluationStore } from '../../state/useEvaluationStore';
import { CopyButton } from '../CopyButton';
import { RemovableFieldRow } from '../RemovableFieldRow';
import { ScaleTrack } from '../ScaleTrack';

interface PointListProps {
  legend: string;
  addLabel: string;
  placeholder: string;
  ariaPrefix: string;
  points: ResponseExperiencePoint[];
  onChange: (points: ResponseExperiencePoint[]) => void;
}

function PointList({
  legend,
  addLabel,
  placeholder,
  ariaPrefix,
  points,
  onChange,
}: PointListProps) {
  return (
    <div className="min-w-0 space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className="field-title">{legend}</h2>
        <button
          type="button"
          className="add-button"
          onClick={() => onChange([...points, { text: '' }])}
        >
          <Plus aria-hidden="true" size={14} />
          {addLabel}
        </button>
      </div>

      {points.length === 0 ? (
        <p className="rounded-[14px] border border-dashed border-line px-3 py-4 text-center text-[13px] leading-relaxed text-muted">
          Nothing listed yet.
        </p>
      ) : (
        <ul className="space-y-3">
          {points.map((point, index) => (
            <RemovableFieldRow
              key={index}
              label={ariaPrefix}
              index={index + 1}
              onRemove={() => onChange(points.filter((_point, position) => position !== index))}
            >
              <div className="field-card">
                <textarea
                  rows={1}
                  className="field-plain mt-0"
                  aria-label={`${ariaPrefix} ${index + 1}`}
                  placeholder={placeholder}
                  value={point.text}
                  onChange={(event) =>
                    onChange(
                      points.map((entry, position) =>
                        position === index ? { text: event.target.value } : entry,
                      ),
                    )
                  }
                />
              </div>
            </RemovableFieldRow>
          ))}
        </ul>
      )}
    </div>
  );
}

export function ResponseExperienceView() {
  const { responseExperience } = useEvaluationStore();
  const perfect = responseExperience.rating === '5/5';
  const output = formatResponseExperience(responseExperience);

  function update(patch: Partial<ResponseExperienceState>): void {
    evaluationStore.updateResponseExperience(patch);
  }

  return (
    <div className="flex flex-col gap-5">
      <section className="min-w-0 space-y-3">
        <h2 className="field-title">Response Experience</h2>
        <ScaleTrack
          label="Response experience rating"
          options={RESPONSE_EXPERIENCE_OPTIONS}
          value={responseExperience.rating}
          onChange={(rating) => {
            const seeded = responseExperienceJustificationForRating(rating);

            update(seeded === null ? { rating } : { rating, justification: seeded });
          }}
        />

        {perfect ? (
          <div className="min-w-0 space-y-2 pt-2">
            <label htmlFor="response-experience-justification" className="field-caption">
              Justification
            </label>
            <div className="field-card">
              <textarea
                id="response-experience-justification"
                className="field-plain mt-0"
                rows={3}
                placeholder="Why can this response not be improved?"
                value={responseExperience.justification}
                onChange={(event) => update({ justification: event.target.value })}
              />
            </div>
          </div>
        ) : (
          <>
            <PointList
              legend="Expected"
              addLabel="Add Expected"
              ariaPrefix="Expected point"
              placeholder="What should the response have done?"
              points={responseExperience.expectedPoints}
              onChange={(expectedPoints) => update({ expectedPoints })}
            />
            <PointList
              legend="Actual"
              addLabel="Add Actual"
              ariaPrefix="Actual point"
              placeholder="What did the response actually do?"
              points={responseExperience.actualPoints}
              onChange={(actualPoints) => update({ actualPoints })}
            />
          </>
        )}
      </section>

      <section className="min-w-0 space-y-3 pt-1">
        <div className="flex items-center justify-between gap-3">
          <h2 className="field-title">Live output</h2>
          <CopyButton text={output} label="Copy Response Experience" />
        </div>

        <pre data-testid="response-experience-output" className="output-box">
          {output}
        </pre>
      </section>
    </div>
  );
}
