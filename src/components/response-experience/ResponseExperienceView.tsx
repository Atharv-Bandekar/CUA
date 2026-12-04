import { Plus } from 'lucide-react';
import {
  RESPONSE_EXPERIENCE_OPTIONS,
  formatResponseExperience,
  responseExperienceJustificationForRating,
  type ResponseExperiencePoint,
  type ResponseExperienceState,
} from '../../domain/responseExperience';
import { isFieldRequired, requiredResponseExperienceFields } from '../../domain/validation';
import { evaluationStore, useEvaluationStore } from '../../state/useEvaluationStore';
import { CopyButton } from '../CopyButton';
import { RemovableFieldRow } from '../RemovableFieldRow';
import { RequiredBadge } from '../RequiredBadge';
import { RequirementsBanner } from '../RequirementsBanner';
import { ScaleTrack } from '../ScaleTrack';

interface PointListProps {
  legend: string;
  addLabel: string;
  placeholder: string;
  ariaPrefix: string;
  points: ResponseExperiencePoint[];
  onChange: (points: ResponseExperiencePoint[]) => void;
  /** Id prefix the required-field rules use for this list. */
  idPrefix: string;
  /** True while the rules still flag `id` as empty. */
  needs: (id: string) => boolean;
}

function PointList({
  legend,
  addLabel,
  placeholder,
  ariaPrefix,
  points,
  onChange,
  idPrefix,
  needs,
}: PointListProps) {
  return (
    <div className="min-w-0 space-y-3">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <h2 className="field-title">{legend}</h2>
          {needs(idPrefix) ? <RequiredBadge /> : null}
        </div>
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
              <div
                className={`field-card${needs(`${idPrefix}.${index}`) ? ' ring-1 ring-warn/40' : ''}`}
              >
                {needs(`${idPrefix}.${index}`) ? (
                  <div className="mb-1 flex justify-end">
                    <RequiredBadge />
                  </div>
                ) : null}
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
  const missing = requiredResponseExperienceFields(responseExperience);
  const needs = (id: string): boolean => isFieldRequired(missing, id);

  function update(patch: Partial<ResponseExperienceState>): void {
    evaluationStore.updateResponseExperience(patch);
  }

  return (
    <div className="flex flex-col gap-5">
      <RequirementsBanner missing={missing} />

      <section className="min-w-0 space-y-3">
        <div className="flex items-center gap-2">
          <h2 className="field-title">Response Experience</h2>
          {needs('responseExperience.rating') ? <RequiredBadge /> : null}
        </div>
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
            <div className="flex items-center gap-2">
              <label htmlFor="response-experience-justification" className="field-caption">
                Justification
              </label>
              {needs('responseExperience.justification') ? <RequiredBadge /> : null}
            </div>
            <div
              className={`field-card${needs('responseExperience.justification') ? ' ring-1 ring-warn/40' : ''}`}
            >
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
              idPrefix="responseExperience.expected"
              needs={needs}
            />
            <PointList
              legend="Actual"
              addLabel="Add Actual"
              ariaPrefix="Actual point"
              placeholder="What did the response actually do?"
              points={responseExperience.actualPoints}
              onChange={(actualPoints) => update({ actualPoints })}
              idPrefix="responseExperience.actual"
              needs={needs}
            />
          </>
        )}
      </section>

      <section className="min-w-0 space-y-3 pt-1">
        <div className="flex items-center justify-between gap-3">
          <h2 className="field-title">Live output</h2>
          <CopyButton text={output} label="Copy Response Experience" missing={missing} />
        </div>

        <pre data-testid="response-experience-output" className="output-box">
          {output}
        </pre>
      </section>
    </div>
  );
}
