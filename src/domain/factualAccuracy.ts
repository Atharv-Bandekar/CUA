/**
 * Factual accuracy domain, shared by World Fact Correctness and Account
 * Factuality. Pure TypeScript only — no React, DOM or browser APIs.
 */
import { type RatingOption, ratingOptionLabel, ratingOptions } from './ratingOptions';

export type FactualityRating = '1/5' | '2/5' | '3/5' | '4/5' | '5/5';

/** Stored value → output text. The (x/5) prefix is never printed. */
export const FACTUALITY_RATINGS: Record<FactualityRating, string> = {
  '5/5': 'Completely Accurate',
  '4/5': 'Mostly Accurate',
  '3/5': 'Mixed Accuracy',
  '2/5': 'Inaccurate',
  '1/5': 'Cannot Confidently Assess',
};

/** Worst-first, so the track reads left to right from the worst rating to the best. */
const FACTUALITY_ORDER: readonly FactualityRating[] = ['1/5', '2/5', '3/5', '4/5', '5/5'];

export const FACTUALITY_OPTIONS: readonly RatingOption<FactualityRating>[] = ratingOptions(
  FACTUALITY_RATINGS,
  FACTUALITY_ORDER,
);

export type ClaimClassification = 'Objective' | 'Subjective' | '';

export const CLAIM_CLASSIFICATIONS: readonly Exclude<ClaimClassification, ''>[] = [
  'Objective',
  'Subjective',
];

export type ClaimAccuracy =
  | 'Inaccurate'
  | 'Unsupported'
  | 'Disputed'
  | 'Accurate'
  | "Can't confidently assess"
  | '';

/**
 * Accuracy choices in rising order, from least to most supportable. This is the
 * order the claim tally prints in; the track uses CLAIM_ACCURACY_OPTIONS.
 */
export const CLAIM_ACCURACIES: readonly Exclude<ClaimAccuracy, ''>[] = [
  'Inaccurate',
  'Unsupported',
  'Disputed',
  'Accurate',
  "Can't confidently assess",
];

/**
 * Accuracy track order: weakest on the left and Accurate on the right, with the
 * cannot-assess escape at the far left, mirroring the final rating scales.
 */
const CLAIM_ACCURACY_TRACK_ORDER: readonly Exclude<ClaimAccuracy, ''>[] = [
  "Can't confidently assess",
  'Inaccurate',
  'Unsupported',
  'Disputed',
  'Accurate',
];

export const CLAIM_ACCURACY_OPTIONS: readonly RatingOption<Exclude<ClaimAccuracy, ''>>[] =
  CLAIM_ACCURACY_TRACK_ORDER.map((accuracy) => ({ value: accuracy, label: accuracy }));

export type FactualitySectionKind = 'worldFactCorrectness' | 'accountFactuality';

/** Accuracy value that rules out any checkable justification. */
export const CANNOT_ASSESS_ACCURACY: Exclude<ClaimAccuracy, ''> = "Can't confidently assess";

/**
 * Fixed justification openers offered by the Predefined dropdown, in the order
 * they are listed. Picking one replaces the claim's justification verbatim.
 */
export const CLAIM_JUSTIFICATION_PRESETS: readonly string[] = [
  "Agent's log confirms it.",
  "Agent's log and a screenshot in it confirm it.",
  "Agent's logs and screenshots in them confirm it.",
  "Agent's log and the content in it confirm it.",
  "Agent's logs and the content in them confirm it.",
];

/** Claim justification written when nothing checkable exists in the section. */
export const CLAIM_CANNOT_ASSESS_JUSTIFICATIONS: Record<FactualitySectionKind, string> = {
  worldFactCorrectness: 'No world fact can be checked for this claim.',
  accountFactuality: 'No tool call can be checked for this claim.',
};

/** Final justification written when the section cannot be confidently assessed. */
export const FINAL_CANNOT_ASSESS_JUSTIFICATIONS: Record<FactualitySectionKind, string> = {
  worldFactCorrectness: 'No world fact to check here.',
  accountFactuality: 'No tool call to check here.',
};

/**
 * Final justification written when a rating means every claim held up. World
 * fact claims are checked against outside sources, so only Account Factuality,
 * where the agent's own logs and screenshots back each claim, seeds this text.
 */
export const FINAL_COMPLETELY_ACCURATE_JUSTIFICATIONS: Record<
  FactualitySectionKind,
  string | null
> = {
  worldFactCorrectness: null,
  accountFactuality:
    'I have rated the response as completely accurate, as claims made by the agent have been verified using its logs, content and screenshots in them.',
};

export interface ClaimSource {
  text: string;
}

export interface Claim {
  text: string;
  classification: ClaimClassification;
  accuracy: ClaimAccuracy;
  justification: string;
  sources: ClaimSource[];
}

export interface FactualAccuracyState {
  claims: Claim[];
  finalRating: FactualityRating | '';
  finalJustification: string;
}

export function createEmptyClaim(): Claim {
  return {
    text: '',
    classification: '',
    accuracy: '',
    justification: '',
    sources: [],
  };
}

export function createEmptyClaimSource(): ClaimSource {
  return { text: '' };
}

/**
 * A copy of `claims` with a fresh empty claim inserted directly after the claim
 * at `index`, so one statement can be split further wherever the reviewer's
 * check reveals it needs to be. Numbering is derived from the array position,
 * so every claim below the insertion shifts down one number.
 */
export function insertClaimAfter(claims: readonly Claim[], index: number): Claim[] {
  const position = Math.min(Math.max(index + 1, 0), claims.length);

  return [...claims.slice(0, position), createEmptyClaim(), ...claims.slice(position)];
}

export function factualityRatingLabel(rating: FactualityRating | ''): string {
  return ratingOptionLabel(FACTUALITY_RATINGS, rating);
}

/**
 * Justification to write when a claim's accuracy is picked, or `null` when the
 * existing text should be left alone.
 */
export function claimJustificationForAccuracy(
  accuracy: ClaimAccuracy,
  section: FactualitySectionKind,
): string | null {
  return accuracy === CANNOT_ASSESS_ACCURACY ? CLAIM_CANNOT_ASSESS_JUSTIFICATIONS[section] : null;
}

/**
 * Final justification to write when the section rating is picked, or `null`
 * when the existing text should be left alone.
 */
export function finalJustificationForRating(
  rating: FactualityRating | '',
  section: FactualitySectionKind,
): string | null {
  if (rating === '1/5') {
    return FINAL_CANNOT_ASSESS_JUSTIFICATIONS[section];
  }

  if (rating === '5/5') {
    return FINAL_COMPLETELY_ACCURATE_JUSTIFICATIONS[section];
  }

  return null;
}

function normalizeSingleLine(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

function classificationLine(claim: Claim): string {
  return [claim.classification, claim.accuracy].filter((part) => part !== '').join(' - ');
}

/**
 * Claim tally printed after the claim blocks. Every accuracy is listed, in
 * rising order, even when its count is zero.
 */
export function formatClaimSummary(claims: readonly Claim[]): string {
  const counts = CLAIM_ACCURACIES.map((accuracy) => {
    const count = claims.filter((claim) => claim.accuracy === accuracy).length;

    return `- ${count} ${accuracy}`;
  });

  return [`The response contains ${claims.length} claim(s):`, ...counts].join('\n');
}

/**
 * Compiles one justification builder section. Claims are numbered from
 * `firstClaimNumber` (Account Factuality starts at 1, World Fact Correctness
 * continues after it), their sources are numbered within each claim, the claim
 * tally follows them, and the section rating and justification close the block.
 */
export function formatJustificationBuilder(
  state: FactualAccuracyState,
  firstClaimNumber = 1,
): string {
  const claimBlocks = state.claims.map((claim, index) => {
    const lines: string[] = [`Claim ${firstClaimNumber + index}: ${claim.text}`, ''];

    const ratingLine = classificationLine(claim);

    if (ratingLine !== '') {
      lines.push(ratingLine);
    }

    lines.push(`Justification: ${claim.justification}`);

    claim.sources.forEach((source, sourceIndex) => {
      lines.push(`Source ${sourceIndex + 1}: ${source.text}`);
    });

    return lines.join('\n');
  });

  const finalBlock = [
    `Final Rating: ${factualityRatingLabel(state.finalRating)}`,
    `Final Justification: ${state.finalJustification}`,
  ].join('\n');

  const summaryBlocks =
    state.claims.length > 0 ? [formatClaimSummary(state.claims)] : [];

  return [...claimBlocks, ...summaryBlocks, finalBlock].join('\n\n');
}

/**
 * Objective, non-blank claims numbered from `firstClaimNumber`, one blank line
 * apart, so each claim can be copied out on its own.
 */
export function formatObjectiveClaimsList(
  claims: readonly Claim[],
  firstClaimNumber = 1,
): string {
  return claims
    .filter((claim) => claim.classification === 'Objective' && claim.text.trim() !== '')
    .map((claim, index) => `Claim ${firstClaimNumber + index}: ${normalizeSingleLine(claim.text)}`)
    .join('\n\n');
}
