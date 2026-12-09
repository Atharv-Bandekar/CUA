/**
 * Required-field rules for every section. Each rule returns the fields that are
 * still empty, so a section can flag every one of them — pre-existing rows and
 * rows the reviewer keeps adding. Pure TypeScript only — no React, DOM or
 * browser APIs.
 */
import type { FactualAccuracyState, NumberedClaim } from './factualAccuracy';
import type { ResponseExperienceState } from './responseExperience';
import type { TaskCompletionState } from './taskCompletion';

/** One empty field: a stable id for the input, and a label for the checklist. */
export interface RequiredField {
  id: string;
  label: string;
}

function isBlank(text: string): boolean {
  return text.trim() === '';
}

/** True when the section reports `id` as still empty. */
export function isFieldRequired(missing: readonly RequiredField[], id: string): boolean {
  return missing.some((field) => field.id === id);
}

/**
 * Task Completion: the goal and its Yes / No answer, every condition's text and
 * status, the final rating, the justification, and both slots of every separate
 * infrastructure row. No condition is required: some tasks have none.
 */
export function requiredTaskCompletionFields(state: TaskCompletionState): RequiredField[] {
  const fields: RequiredField[] = [];

  if (isBlank(state.mainGoal)) {
    fields.push({ id: 'taskCompletion.mainGoal', label: 'Main goal' });
  }

  if (state.mainGoalStatus === '') {
    fields.push({ id: 'taskCompletion.mainGoalStatus', label: 'Main goal status' });
  }


  state.conditions.forEach((condition, index) => {
    if (isBlank(condition.text)) {
      fields.push({
        id: `taskCompletion.condition.${index}.text`,
        label: `Condition ${index + 1}`,
      });
    }

    if (condition.status === '') {
      fields.push({
        id: `taskCompletion.condition.${index}.status`,
        label: `Condition ${index + 1} status`,
      });
    }
  });

  if (state.finalRating === '') {
    fields.push({ id: 'taskCompletion.finalRating', label: 'Final rating' });
  }

  if (isBlank(state.justification)) {
    fields.push({ id: 'taskCompletion.justification', label: 'Justification' });
  }

  if (state.separateInfrastructureList) {
    state.infrastructureIssues.forEach((issue, index) => {
      if (isBlank(issue.action)) {
        fields.push({
          id: `taskCompletion.issue.${index}.action`,
          label: `Issue ${index + 1} action`,
        });
      }

      if (isBlank(issue.failure)) {
        fields.push({
          id: `taskCompletion.issue.${index}.failure`,
          label: `Issue ${index + 1} failure`,
        });
      }
    });
  }

  return fields;
}

/**
 * World Fact Correctness and Account Factuality share one rule set: for every
 * claim its text, accuracy, classification, justification, at least one source
 * and then every source's text, then the section rating and final
 * justification. No claim is required: a task can have nothing to check in one
 * of the two sections. Labels carry the claim's worksheet number; ids use its
 * place inside the section.
 */
export function requiredFactualityFields(
  entries: readonly NumberedClaim[],
  state: FactualAccuracyState,
): RequiredField[] {
  const fields: RequiredField[] = [];

  entries.forEach(({ claim, number: claimNumber }, index) => {

    if (isBlank(claim.text)) {
      fields.push({ id: `factuality.claim.${index}.text`, label: `Claim ${claimNumber}` });
    }

    if (claim.accuracy === '') {
      fields.push({
        id: `factuality.claim.${index}.accuracy`,
        label: `Claim ${claimNumber} accuracy`,
      });
    }

    if (claim.classification === '') {
      fields.push({
        id: `factuality.claim.${index}.classification`,
        label: `Claim ${claimNumber} classification`,
      });
    }

    if (isBlank(claim.justification)) {
      fields.push({
        id: `factuality.claim.${index}.justification`,
        label: `Claim ${claimNumber} justification`,
      });
    }

    if (claim.sources.length === 0) {
      fields.push({
        id: `factuality.claim.${index}.sources`,
        label: `Claim ${claimNumber} source`,
      });
    }

    claim.sources.forEach((source, sourceIndex) => {
      if (isBlank(source.text)) {
        fields.push({
          id: `factuality.claim.${index}.source.${sourceIndex}`,
          label: `Claim ${claimNumber} source ${sourceIndex + 1}`,
        });
      }
    });
  });

  if (state.finalRating === '') {
    fields.push({ id: 'factuality.finalRating', label: 'Final rating' });
  }

  if (isBlank(state.finalJustification)) {
    fields.push({ id: 'factuality.finalJustification', label: 'Final justification' });
  }

  return fields;
}

/**
 * Response Experience: the rating, then either the justification for a perfect
 * score or both improvement lists (each non-empty, every row filled).
 */
export function requiredResponseExperienceFields(
  state: ResponseExperienceState,
): RequiredField[] {
  const fields: RequiredField[] = [];

  if (state.rating === '') {
    fields.push({ id: 'responseExperience.rating', label: 'Rating' });
  }

  if (state.rating === '5/5') {
    if (isBlank(state.justification)) {
      fields.push({ id: 'responseExperience.justification', label: 'Justification' });
    }

    return fields;
  }

  if (state.expectedPoints.length === 0) {
    fields.push({ id: 'responseExperience.expected', label: 'At least one expected point' });
  }

  if (state.actualPoints.length === 0) {
    fields.push({ id: 'responseExperience.actual', label: 'At least one actual point' });
  }

  state.expectedPoints.forEach((point, index) => {
    if (isBlank(point.text)) {
      fields.push({
        id: `responseExperience.expected.${index}`,
        label: `Expected ${index + 1}`,
      });
    }
  });

  state.actualPoints.forEach((point, index) => {
    if (isBlank(point.text)) {
      fields.push({ id: `responseExperience.actual.${index}`, label: `Actual ${index + 1}` });
    }
  });

  return fields;
}
