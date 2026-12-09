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

/** Both sections, account first: the order a worksheet is read in. */
export const FACTUALITY_SECTIONS: readonly FactualitySectionKind[] = [
  'accountFactuality',
  'worldFactCorrectness',
];

/** The section a claim moves to when it leaves the given one. */
export function otherFactualitySection(section: FactualitySectionKind): FactualitySectionKind {
  return section === 'accountFactuality' ? 'worldFactCorrectness' : 'accountFactuality';
}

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
  /**
   * Section the claim is filed under. Moving a claim changes this field and
   * nothing else, so the claim keeps its number.
   */
  section: FactualitySectionKind;
  text: string;
  classification: ClaimClassification;
  accuracy: ClaimAccuracy;
  justification: string;
  sources: ClaimSource[];
}

/** Rating and closing justification of one factuality section. */
export interface FactualAccuracyState {
  finalRating: FactualityRating | '';
  finalJustification: string;
}

/** A claim with its number in the worksheet and its place inside one section. */
export interface NumberedClaim {
  claim: Claim;
  /** 1-based number in the whole worksheet sequence; both outputs print it. */
  number: number;
  /** 0-based position inside its own section; required-field ids use it. */
  index: number;
}

export function createEmptyClaim(section: FactualitySectionKind): Claim {
  return {
    section,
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
 * The claims filed under `section`, in worksheet order, each carrying the
 * number of its place in the whole sequence. Both outputs and every heading
 * print that number, so a claim moved between sections keeps the number the
 * reviewer already wrote down.
 */
export function numberedClaims(
  claims: readonly Claim[],
  section: FactualitySectionKind,
): NumberedClaim[] {
  const entries: NumberedClaim[] = [];

  claims.forEach((claim, position) => {
    if (claim.section === section) {
      entries.push({ claim, number: position + 1, index: entries.length });
    }
  });

  return entries;
}

function positionOf(number: number, length: number): number {
  return Math.min(Math.max(number - 1, 0), Math.max(length - 1, 0));
}

/** A copy with an empty claim added at the end of the given section. */
export function appendClaim(claims: readonly Claim[], section: FactualitySectionKind): Claim[] {
  return [...claims, createEmptyClaim(section)];
}

/** A copy with `patch` applied to the claim numbered `number`. */
export function updateClaimAt(
  claims: readonly Claim[],
  number: number,
  patch: Partial<Claim>,
): Claim[] {
  const position = positionOf(number, claims.length);

  return claims.map((claim, index) => (index === position ? { ...claim, ...patch } : claim));
}

/**
 * A copy with a fresh empty claim inserted directly after the claim numbered
 * `number`, filed under the same section. Every later claim takes one number
 * higher, in both sections at once.
 */
export function insertClaimAfter(claims: readonly Claim[], number: number): Claim[] {
  const position = Math.min(Math.max(number, 0), claims.length);
  const anchor = claims[position - 1];
  const section = anchor === undefined ? 'accountFactuality' : anchor.section;

  return [...claims.slice(0, position), createEmptyClaim(section), ...claims.slice(position)];
}

/** A copy without the claim numbered `number`; every later claim moves up one. */
export function removeClaimAt(claims: readonly Claim[], number: number): Claim[] {
  const position = positionOf(number, claims.length);

  return claims.filter((_claim, index) => index !== position);
}

/**
 * Files the claim numbered `number` under `section`. Its place in the sequence
 * is unchanged, so its number does not change.
 */
export function moveClaimToSection(
  claims: readonly Claim[],
  number: number,
  section: FactualitySectionKind,
): Claim[] {
  return updateClaimAt(claims, number, { section });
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
 * Compiles one justification builder section from its numbered claims: each
 * claim prints its worksheet number, its sources are numbered within the claim,
 * the section's claim tally follows them, and the rating and final
 * justification close the block.
 */
export function formatJustificationBuilder(
  entries: readonly NumberedClaim[],
  state: FactualAccuracyState,
): string {
  const claimBlocks = entries.map(({ claim, number }) => {
    const lines: string[] = [`Claim ${number}: ${claim.text}`, ''];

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
    entries.length > 0 ? [formatClaimSummary(entries.map((entry) => entry.claim))] : [];

  return [...claimBlocks, ...summaryBlocks, finalBlock].join('\n\n');
}

/**
 * Objective, non-blank claims each printed with its own worksheet number, one
 * blank line apart, so each claim can be copied out on its own.
 */
export function formatObjectiveClaimsList(entries: readonly NumberedClaim[]): string {
  return entries
    .filter(({ claim }) => claim.classification === 'Objective' && claim.text.trim() !== '')
    .map(({ claim, number }) => `Claim ${number}: ${normalizeSingleLine(claim.text)}`)
    .join('\n\n');
}
