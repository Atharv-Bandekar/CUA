import { describe, expect, it } from 'vitest';
import {
  isFieldRequired,
  requiredFactualityFields,
  requiredResponseExperienceFields,
  requiredTaskCompletionFields,
} from '../../src/domain/validation';
import type { FactualAccuracyState } from '../../src/domain/factualAccuracy';
import type { ResponseExperienceState } from '../../src/domain/responseExperience';
import type { TaskCompletionState } from '../../src/domain/taskCompletion';

const completeTaskCompletion: TaskCompletionState = {
  mainGoal: 'Close all Q3 tickets',
  mainGoalStatus: '5/5',
  conditions: [
    { text: 'Check revenue figures', status: '5/5' },
    { text: 'Review churn notes', status: '1/5' },
  ],
  finalRating: '5/5',
  justification: 'All tickets closed and verified.',
  separateInfrastructureList: false,
  infrastructureIssues: [],
};

const completeFactuality: FactualAccuracyState = {
  claims: [
    {
      text: 'Revenue grew 12% in Q3.',
      classification: 'Objective',
      accuracy: 'Accurate',
      justification: "Agent's log confirms it.",
      sources: [{ text: 'CRM export' }, { text: 'https://example.com/q3' }],
    },
  ],
  finalRating: '5/5',
  finalJustification: 'Every claim checks out.',
};

const completeResponseExperience: ResponseExperienceState = {
  rating: '3/5',
  justification: '',
  expectedPoints: [{ text: 'Mention the ticket count' }],
  actualPoints: [{ text: 'Omitted the ticket count' }],
};

describe('requiredTaskCompletionFields', () => {
  it('reports nothing for a fully filled section', () => {
    expect(requiredTaskCompletionFields(completeTaskCompletion)).toEqual([]);
  });

  it('flags the main goal, its status, the rating and the justification', () => {
    const missing = requiredTaskCompletionFields({
      ...completeTaskCompletion,
      mainGoal: '   ',
      mainGoalStatus: '',
      finalRating: '',
      justification: '  ',
    });

    expect(missing.map((field) => field.label)).toEqual([
      'Main goal',
      'Main goal status',
      'Final rating',
      'Justification',
    ]);
  });

  it('never asks for a condition, so a task with none stays valid', () => {
    const missing = requiredTaskCompletionFields({
      ...completeTaskCompletion,
      conditions: [],
    });

    expect(missing).toEqual([]);
  });

  it('flags every unfilled condition text and status, numbered from one', () => {
    const missing = requiredTaskCompletionFields({
      ...completeTaskCompletion,
      conditions: [
        { text: '', status: '' },
        { text: 'Keep this', status: '5/5' },
        { text: 'Keep this too', status: '' },
      ],
    });

    expect(missing).toEqual([
      { id: 'taskCompletion.condition.0.text', label: 'Condition 1' },
      { id: 'taskCompletion.condition.0.status', label: 'Condition 1 status' },
      { id: 'taskCompletion.condition.2.status', label: 'Condition 3 status' },
    ]);
  });

  it('flags the action and failure slots of a separate issue row', () => {
    const missing = requiredTaskCompletionFields({
      ...completeTaskCompletion,
      separateInfrastructureList: true,
      infrastructureIssues: [{ action: '', failure: 'the tool returned a 403' }],
    });

    expect(missing).toEqual([{ id: 'taskCompletion.issue.0.action', label: 'Issue 1 action' }]);
  });

  it('ignores issue rows when the list is not separate', () => {
    const missing = requiredTaskCompletionFields({
      ...completeTaskCompletion,
      infrastructureIssues: [{ action: '', failure: '' }],
    });

    expect(missing).toEqual([]);
  });
});

describe('requiredFactualityFields', () => {
  it('reports nothing for a fully filled section', () => {
    expect(requiredFactualityFields(completeFactuality)).toEqual([]);
  });

  it('never asks for a claim, so a section with none can be rated', () => {
    const missing = requiredFactualityFields({
      claims: [],
      finalRating: '5/5',
      finalJustification: 'Nothing checkable here.',
    });

    expect(missing).toEqual([]);
  });

  it('numbers the claim labels from the given first claim number', () => {
    const missing = requiredFactualityFields(
      {
        claims: [{ ...completeFactuality.claims[0], text: '' }],
        finalRating: '5/5',
        finalJustification: 'Checked.',
      },
      4,
    );

    expect(missing).toEqual([{ id: 'factuality.claim.0.text', label: 'Claim 4' }]);
  });

  it('asks for at least one source on every claim', () => {
    const missing = requiredFactualityFields({
      claims: [{ ...completeFactuality.claims[0], sources: [] }],
      finalRating: '5/5',
      finalJustification: 'Checked.',
    });

    expect(missing).toEqual([{ id: 'factuality.claim.0.sources', label: 'Claim 1 source' }]);
  });

  it('flags the claim text, accuracy, classification, justification and every source', () => {
    const missing = requiredFactualityFields({
      claims: [
        {
          text: ' ',
          classification: '',
          accuracy: '',
          justification: '',
          sources: [{ text: '' }, { text: 'CRM export' }],
        },
        completeFactuality.claims[0],
      ],
      finalRating: '',
      finalJustification: '',
    });

    expect(missing).toEqual([
      { id: 'factuality.claim.0.text', label: 'Claim 1' },
      { id: 'factuality.claim.0.accuracy', label: 'Claim 1 accuracy' },
      { id: 'factuality.claim.0.classification', label: 'Claim 1 classification' },
      { id: 'factuality.claim.0.justification', label: 'Claim 1 justification' },
      { id: 'factuality.claim.0.source.0', label: 'Claim 1 source 1' },
      { id: 'factuality.finalRating', label: 'Final rating' },
      { id: 'factuality.finalJustification', label: 'Final justification' },
    ]);
  });
});

describe('requiredResponseExperienceFields', () => {
  it('reports nothing for a fully filled non-perfect rating', () => {
    expect(requiredResponseExperienceFields(completeResponseExperience)).toEqual([]);
  });

  it('flags the rating and both empty point lists', () => {
    const missing = requiredResponseExperienceFields({
      rating: '',
      justification: '',
      expectedPoints: [],
      actualPoints: [],
    });

    expect(missing).toEqual([
      { id: 'responseExperience.rating', label: 'Rating' },
      { id: 'responseExperience.expected', label: 'At least one expected point' },
      { id: 'responseExperience.actual', label: 'At least one actual point' },
    ]);
  });

  it('flags every unfilled expected and actual point', () => {
    const missing = requiredResponseExperienceFields({
      ...completeResponseExperience,
      expectedPoints: [{ text: ' ' }],
      actualPoints: [{ text: 'Kept' }, { text: '' }],
    });

    expect(missing).toEqual([
      { id: 'responseExperience.expected.0', label: 'Expected 1' },
      { id: 'responseExperience.actual.1', label: 'Actual 2' },
    ]);
  });

  it('requires the justification instead of the point lists for a perfect rating', () => {
    const missing = requiredResponseExperienceFields({
      rating: '5/5',
      justification: ' ',
      expectedPoints: [{ text: '' }],
      actualPoints: [],
    });

    expect(missing).toEqual([
      { id: 'responseExperience.justification', label: 'Justification' },
    ]);
  });
});

describe('isFieldRequired', () => {
  it('matches a field by id', () => {
    const missing = requiredTaskCompletionFields({
      ...completeTaskCompletion,
      finalRating: '',
    });

    expect(isFieldRequired(missing, 'taskCompletion.finalRating')).toBe(true);
    expect(isFieldRequired(missing, 'taskCompletion.justification')).toBe(false);
  });
});
