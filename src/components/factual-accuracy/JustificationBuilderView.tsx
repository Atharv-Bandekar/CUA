import { Plus } from 'lucide-react';
import {
  CLAIM_ACCURACY_OPTIONS,
  CLAIM_CLASSIFICATIONS,
  CLAIM_JUSTIFICATION_PRESETS,
  FACTUALITY_OPTIONS,
  appendClaim,
  claimJustificationForAccuracy,
  createEmptyClaimSource,
  finalJustificationForRating,
  formatJustificationBuilder,
  formatObjectiveClaimsList,
  insertClaimAfter,
  moveClaimToSection,
  numberedClaims,
  otherFactualitySection,
  removeClaimAt,
  updateClaimAt,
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

const SECTION_LABELS: Record<FactualitySectionKey, string> = {
  accountFactuality: 'Account Factuality',
  worldFactCorrectness: 'World Fact Correctness',
};

/**
 * Shared, parameterised builder for World Fact Correctness and Account
 * Factuality. Both sections mount this one component — there is no duplicated
 * claim, source or output UI. Claims live in one worksheet-wide list, so a
 * claim moved to the other section keeps the number it already had.
 */
export function JustificationBuilderView({
  section,
  title,
  description,
}: JustificationBuilderViewProps) {
  const appState = useEvaluationStore();
  const claims = appState.claims;
  const entries = numberedClaims(claims, section);
  const sectionState = appState[section];
  const moveTarget = otherFactualitySection(section);
  const moveTargetLabel = SECTION_LABELS[moveTarget];
  const justificationOutput = formatJustificationBuilder(entries, sectionState);
  // Both windows print the same united list: every objective claim from both
  // sections, each with its own worksheet number.
  const objectiveClaimsOutput = formatObjectiveClaimsList(claims);
  const justificationMissing = sectionState.finalJustification.trim() === '';
  const missing = requiredFactualityFields(entries, sectionState);
  const needs = (id: string): boolean => isFieldRequired(missing, id);

  function replaceClaims(next: Claim[]): void {
    evaluationStore.updateClaims(next);
  }

  function updateSection(patch: Partial<FactualAccuracyState>): void {
    evaluationStore.updateFactuality(section, patch);
  }

  function updateClaim(number: number, patch: Partial<Claim>): void {
    replaceClaims(updateClaimAt(claims, number, patch));
  }

  function addSource(claim: Claim, number: number): void {
    updateClaim(number, { sources: [...claim.sources, createEmptyClaimSource()] });
  }

  function removeSource(claim: Claim, number: number, sourceIndex: number): void {
    updateClaim(number, {
      sources: claim.sources.filter((_source, position) => position !== sourceIndex),
    });
  }

  function updateSource(claim: Claim, number: number, sourceIndex: number, text: string): void {
    updateClaim(number, {
      sources: claim.sources.map((source, position) =>
        position === sourceIndex ? { text } : source,
      ),
    });
  }

  const addClaimButton = (
    <button
      type="button"
      className="add-button"
      onClick={() => replaceClaims(appendClaim(claims, section))}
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
            {entries.length === 1 ? '1 claim' : `${entries.length} claims`}
          </span>
        </div>
        <p className="mt-1 text-[12px] leading-relaxed text-muted">{description}</p>
      </section>

      <RequirementsBanner missing={missing} />

      {entries.length === 0 ? (
        <p className="rounded-[14px] border border-dashed border-line px-3 py-6 text-center text-[13px] leading-relaxed text-muted">
          No claims yet. Add one claim at a time and rate how it holds up.
        </p>
      ) : (
        <ul className="flex flex-col gap-8">
          {entries.map(({ claim, number: claimNumber }, index) => (
            <li key={claimNumber} className="min-w-0 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex min-w-0 flex-wrap items-center gap-3">
                  <h3 className="min-w-0 text-[24px] leading-none font-semibold text-ink">
                    Claim {claimNumber}
                  </h3>
                  <button
                    type="button"
                    onClick={() => replaceClaims(moveClaimToSection(claims, claimNumber, moveTarget))}
                    className="pill-button"
                    aria-label={`Move claim ${claimNumber} to ${moveTargetLabel}`}
                  >
                    Move to {moveTargetLabel}
                  </button>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => replaceClaims(insertClaimAfter(claims, claimNumber, section))}
                    className="pill-button"
                    aria-label={`Add claim after claim ${claimNumber}`}
                  >
                    Add Claim
                  </button>
                  <button
                    type="button"
                    onClick={() => replaceClaims(removeClaimAt(claims, claimNumber))}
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
                  onChange={(event) => updateClaim(claimNumber, { text: event.target.value })}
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
                      claimNumber,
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
                  onChange={(classification) => updateClaim(claimNumber, { classification })}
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
                        updateClaim(claimNumber, { justification: event.target.value });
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
                  onChange={(event) => updateClaim(claimNumber, { justification: event.target.value })}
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
                        onRemove={() => removeSource(claim, claimNumber, sourceIndex)}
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
                              updateSource(claim, claimNumber, sourceIndex, event.target.value)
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
                    onClick={() => addSource(claim, claimNumber)}
                  >
                    <Plus aria-hidden="true" size={14} />
                    Add Source
                  </button>
                </div>
              </div>
            </li>
          ))}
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
          value={sectionState.finalRating}
          onChange={(finalRating) => {
            const seeded = finalJustificationForRating(finalRating, section);

            updateSection(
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
            value={sectionState.finalJustification}
            onChange={(event) => updateSection({ finalJustification: event.target.value })}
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
            {justificationMissing ? 'Justification output' : sectionState.finalJustification}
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
