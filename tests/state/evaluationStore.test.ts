import { describe, expect, it } from 'vitest';
import { numberedClaims } from '../../src/domain/factualAccuracy';
import type { StorageLike } from '../../src/state/storage';
import {
  EVALUATION_STORAGE_KEY,
  createEvaluationStore,
} from '../../src/state/useEvaluationStore';

function storageWith(value: unknown): StorageLike {
  return {
    getItem: (key) => (key === EVALUATION_STORAGE_KEY ? JSON.stringify(value) : null),
    setItem: () => undefined,
    removeItem: () => undefined,
  };
}

describe('loading a saved worksheet', () => {
  it('numbers claims saved inside the two sections exactly as before', () => {
    const store = createEvaluationStore({
      storage: storageWith({
        accountFactuality: {
          claims: [{ text: 'Account one' }],
          finalRating: '4/5',
          finalJustification: 'One claim was off.',
        },
        worldFactCorrectness: {
          claims: [{ text: 'World two' }, { text: 'World three' }],
          finalRating: '5/5',
          finalJustification: 'All verified.',
        },
      }),
    });

    const state = store.getState();

    expect(state.claims.map((claim) => [claim.section, claim.text])).toEqual([
      ['accountFactuality', 'Account one'],
      ['worldFactCorrectness', 'World two'],
      ['worldFactCorrectness', 'World three'],
    ]);
    expect(
      numberedClaims(state.claims, 'worldFactCorrectness').map((entry) => entry.number),
    ).toEqual([2, 3]);
    expect(state.accountFactuality.finalRating).toBe('4/5');
    expect(state.worldFactCorrectness.finalJustification).toBe('All verified.');
  });

  it('reads the one claim list and keeps each claim on its own section', () => {
    const store = createEvaluationStore({
      storage: storageWith({
        claims: [
          { section: 'accountFactuality', text: 'Account one' },
          { section: 'worldFactCorrectness', text: 'World two' },
        ],
      }),
    });

    const state = store.getState();

    expect(numberedClaims(state.claims, 'accountFactuality').map((entry) => entry.number)).toEqual(
      [1],
    );
    expect(
      numberedClaims(state.claims, 'worldFactCorrectness').map((entry) => entry.number),
    ).toEqual([2]);
  });
});
