import { Plus } from 'lucide-react';
import {
  CLAIM_ACCURACY_OPTIONS,
  CLAIM_CLASSIFICATIONS,
  CLAIM_JUSTIFICATION_PRESETS,
  FACTUALITY_OPTIONS,
  claimJustificationForAccuracy,
  createEmptyClaim,
  createEmptyClaimSource,
  finalJustificationForRating,
  formatJustificationBuilder,
  formatObjectiveClaimsList,
  insertClaimAfter,
  type Claim,
  type FactualAccuracyState,
} from '../../domain/factualAccuracy';
import { isFieldRequired, requiredFactualityFields } from '../../domain/validation';
import {
  evaluationStore,
  useEvaluationStore,
  type FactualitySectionKey,
} from '../../state/useEvaluationStore';
import { CopyButton } from '../CopyButton';
import { DotScale } from '../DotScale';
import { RemovableFieldRow } from '../RemovableFieldRow';
import { RequiredBadge } from '../RequiredBadge';
import { RequirementsBanner } from '../RequirementsBanner';
import { ScaleTrack } from '../ScaleTrack';

export interface JustificationBuilderViewProps {
  section: FactualitySectionKey;
  title: string;
  description: string;
}

const CLASSIFICATION_OPTIONS = CLAIM_CLASSIFICATIONS.map((classification) => ({
  value: classification,
  label: classification,
}));

/**
 * Shared, parameterised builder for World Fact Correctness and Account
 * Factuality. Both sections mount this one component — there is no duplicated
 * claim, source or output UI.
 */
export function JustificationBuilderView({
  section,
  title,
  description,
}: JustificationBuilderViewProps) {
  const appState = useEvaluationStore();
  const factuality = appState[section];
  const claims = factuality.claims;
  // World fact claims carry on from every account factuality claim, so both
  // outputs match the combined claim list the reviewer pastes into the task.
  const firstClaimNumber =
    section === 'worldFactCorrectness' ? appState.accountFactuality.claims.length + 1 : 1;
  const justificationOutput = formatJustificationBuilder(factuality, firstClaimNumber);
  const objectiveClaimsOutput = formatObjectiveClaimsList(claims, firstClaimNumber);
  const justificationMissing = factuality.finalJustification.trim() === '';
  const missing = requiredFactualityFields(factuality, firstClaimNumber);
  const needs = (id: string): boolean => isFieldRequired(missing, id);

  function update(patch: Partial<FactualAccuracyState>): void {
    evaluationStore.updateFactuality(section, patch);
  }

  function updateClaim(index: number, patch: Partial<Claim>): void {
    update({
      claims: claims.map((claim, position) =>
        position === index ? { ...claim, ...patch } : claim,
      ),
    });
  }

  function insertClaim(index: number): void {
    update({ claims: insertClaimAfter(claims, index) });
  }

  function removeClaim(index: number): void {
    update({ claims: claims.filter((_claim, position) => position !== index) });
  }

  function addSource(index: number): void {
    const claim = claims[index];

    if (claim === undefined) {
      return;
    }

    updateClaim(index, { sources: [...claim.sources, createEmptyClaimSource()] });
  }

  function removeSource(claimIndex: number, sourceIndex: number): void {
    const claim = claims[claimIndex];

    if (claim === undefined) {
      return;
    }

    updateClaim(claimIndex, {
      sources: claim.sources.filter((_source, position) => position !== sourceIndex),
    });
  }

  function updateSource(claimIndex: number, sourceIndex: number, text: string): void {
    const claim = claims[claimIndex];

    if (claim === undefined) {
      return;
    }

    updateClaim(claimIndex, {
      sources: claim.sources.map((source, position) =>
        position === sourceIndex ? { text } : source,
      ),
    });
  }

  const addClaimButton = (
    <button
      type="button"
      className="add-button"
      onClick={() => update({ claims: [...claims, createEmptyClaim()] })}
    >
      <Plus aria-hidden="true" size={14} />
      Add Claim
    </button>
  );

  return (
    <div className="flex flex-col gap-5">
      <section className="min-w-0 px-0.5">
        <div className="flex items-start justify-between gap-3">
          <h2 className="min-w-0 text-[17px] leading-tight font-semibold text-ink">{title}</h2>
          <span className="shrink-0 text-[12px] text-muted">
            {claims.length === 1 ? '1 claim' : `${claims.length} claims`}
          </span>
        </div>
        <p className="mt-1 text-[12px] leading-relaxed text-muted">{description}</p>
      </section>

      <RequirementsBanner missing={missing} />

      {claims.length === 0 ? (
        <p className="rounded-[14px] border border-dashed border-line px-3 py-6 text-center text-[13px] leading-relaxed text-muted">
          No claims yet. Add one claim at a time and rate how it holds up.
        </p>
      ) : (
        <ul className="flex flex-col gap-8">
          {claims.map((claim, index) => {
            const claimNumber = firstClaimNumber + index;

            return (
            <li key={index} className="min-w-0 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="min-w-0 text-[24px] leading-none font-semibold text-ink">
                  Claim {claimNumber}
                </h3>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => insertClaim(index)}
                    className="pill-button"
                    aria-label={`Add claim after claim ${claimNumber}`}
                  >
                    Add Claim
                  </button>
                  <button
                    type="button"
                    onClick={() => removeClaim(index)}
                    className="pill-button"
                    aria-label={`Remove claim ${claimNumber}`}
                  >
                    Remove claim {claimNumber}
                  </button>
                </div>
              </div>

              <div
                className={`field-card${needs(`factuality.claim.${index}.text`) ? ' ring-1 ring-warn/40' : ''}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="field-caption">Claim</span>
                  {needs(`factuality.claim.${index}.text`) ? <RequiredBadge /> : null}
                </div>
                <textarea
                  className="field-plain"
                  rows={2}
                  aria-label={`Claim ${claimNumber} text`}
                  placeholder="What did the response claim?"
                  value={claim.text}
                  onChange={(event) => updateClaim(index, { text: event.target.value })}
                />
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <span className="field-title">Accuracy</span>
                  {needs(`factuality.claim.${index}.accuracy`) ? <RequiredBadge /> : null}
                </div>
                <DotScale
                  variant="pressed"
                  label={`Claim ${claimNumber} accuracy`}
                  options={CLAIM_ACCURACY_OPTIONS}
                  value={claim.accuracy}
                  onChange={(accuracy) => {
                    const seeded = claimJustificationForAccuracy(accuracy, section);

                    updateClaim(
                      index,
                      seeded === null ? { accuracy } : { accuracy, justification: seeded },
                    );
                  }}
                />
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <span className="field-title">Classification</span>
                  {needs(`factuality.claim.${index}.classification`) ? <RequiredBadge /> : null}
                </div>
                <DotScale
                  variant="pressed"
                  label={`Claim ${claimNumber} classification`}
                  options={CLASSIFICATION_OPTIONS}
                  value={claim.classification}
                  onChange={(classification) => updateClaim(index, { classification })}
                />
              </div>

              <div
                className={`field-card${needs(`factuality.claim.${index}.justification`) ? ' ring-1 ring-warn/40' : ''}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="field-caption">Justification</span>
                    {needs(`factuality.claim.${index}.justification`) ? <RequiredBadge /> : null}
                  </div>
                  <select
                    className="predefined-select"
                    aria-label={`Claim ${claimNumber} predefined justification`}
                    value=""
                    onChange={(event) => {
                      if (event.target.value !== '') {
                        updateClaim(index, { justification: event.target.value });
                      }
                    }}
                  >
                    <option value="">Predefined</option>
                    {CLAIM_JUSTIFICATION_PRESETS.map((preset) => (
                      <option key={preset} value={preset}>
                        {preset}
                      </option>
                    ))}
                  </select>
                </div>
                <textarea
                  className="field-plain"
                  rows={2}
                  aria-label={`Claim ${claimNumber} justification`}
                  placeholder="Why does this claim earn its accuracy?"
                  value={claim.justification}
                  onChange={(event) => updateClaim(index, { justification: event.target.value })}
                />
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <span className="field-title">Sources</span>
                  {needs(`factuality.claim.${index}.sources`) ? <RequiredBadge /> : null}
                </div>

                {claim.sources.length > 0 && (
                  <ul className="mt-3 space-y-3">
                    {claim.sources.map((source, sourceIndex) => (
                      <RemovableFieldRow
                        key={sourceIndex}
                        label="source"
                        index={sourceIndex + 1}
                        onRemove={() => removeSource(index, sourceIndex)}
                      >
                        <div
                          className={`field-card${needs(`factuality.claim.${index}.source.${sourceIndex}`) ? ' ring-1 ring-warn/40' : ''}`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="field-caption">Source {sourceIndex + 1}</span>
                            {needs(`factuality.claim.${index}.source.${sourceIndex}`) ? (
                              <RequiredBadge />
                            ) : null}
                          </div>
                          <textarea
                            rows={1}
                            className="field-plain break-all"
                            aria-label={`Claim ${claimNumber} source ${sourceIndex + 1}`}
                            placeholder="Source name or URL"
                            value={source.text}
                            onChange={(event) =>
                              updateSource(index, sourceIndex, event.target.value)
                            }
                          />
                        </div>
                      </RemovableFieldRow>
                    ))}
                  </ul>
                )}

                {needs(`factuality.claim.${index}.sources`) ? (
                  <p className="mt-3 text-[12px] text-warn">
                    Add at least one source for this claim.
                  </p>
                ) : null}

                <div className="mt-3">
                  <button
                    type="button"
                    className="add-button"
                    onClick={() => addSource(index)}
                  >
                    <Plus aria-hidden="true" size={14} />
                    Add Source
                  </button>
                </div>
              </div>
            </li>
            );
          })}
        </ul>
      )}

      <div>{addClaimButton}</div>

      <section className="min-w-0 space-y-3 pt-2">
        <div className="flex items-center gap-2">
          <h2 className="field-title">Final Rating</h2>
          {needs('factuality.finalRating') ? <RequiredBadge /> : null}
        </div>
        <ScaleTrack
          label="Final rating"
          options={FACTUALITY_OPTIONS}
          value={factuality.finalRating}
          onChange={(finalRating) => {
            const seeded = finalJustificationForRating(finalRating, section);

            update(
              seeded === null ? { finalRating } : { finalRating, finalJustification: seeded },
            );
          }}
        />

        <div className="field-card">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor={`${section}-final-justification`} className="field-caption">
              Final Justification
            </label>
            {justificationMissing && (
              <span className="rounded-full bg-warn/15 px-2 py-0.5 text-[11px] font-semibold text-warn">
                Required
              </span>
            )}
          </div>
          <textarea
            id={`${section}-final-justification`}
            aria-invalid={justificationMissing}
            className={`field-plain ${justificationMissing ? 'border-b border-warn/70 pb-1' : ''}`}
            rows={3}
            placeholder="Summarise the factuality of the response."
            value={factuality.finalJustification}
            onChange={(event) => update({ finalJustification: event.target.value })}
          />
        </div>
        {justificationMissing && (
          <p className="text-[12px] text-warn">
            A final justification is required before this section is complete.
          </p>
        )}
      </section>

      <section className="min-w-0 space-y-3 pt-1">
        <div className="flex items-start justify-between gap-3">
          <p className="min-w-0 pt-1 text-[15px] leading-snug font-semibold break-words text-ink">
            {justificationMissing ? 'Justification output' : factuality.finalJustification}
          </p>
          <CopyButton text={justificationOutput} label="Copy justification" missing={missing} />
        </div>

        <pre data-testid="factuality-output" className="output-box">
          {justificationOutput}
        </pre>

        <div className="flex items-center justify-between gap-3">
          <h2 className="field-title">Objective claims</h2>
          <CopyButton
            text={objectiveClaimsOutput}
            label="Copy objective claims"
            missing={missing}
          />
        </div>

        <pre data-testid="objective-claims-output" className="output-box max-h-60">
          {objectiveClaimsOutput === '' ? 'No objective claims yet.' : objectiveClaimsOutput}
        </pre>
      </section>
    </div>
  );
}
