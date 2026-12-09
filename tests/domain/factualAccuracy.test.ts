import { describe, expect, it } from 'vitest';
import {
  CLAIM_ACCURACIES,
  CLAIM_ACCURACY_OPTIONS,
  CLAIM_CANNOT_ASSESS_JUSTIFICATIONS,
  CLAIM_JUSTIFICATION_PRESETS,
  FACTUALITY_OPTIONS,
  FACTUALITY_RATINGS,
  FACTUALITY_SECTIONS,
  FINAL_CANNOT_ASSESS_JUSTIFICATIONS,
  appendClaim,
  claimJustificationForAccuracy,
  createEmptyClaim,
  factualityRatingLabel,
  finalJustificationForRating,
  formatClaimSummary,
  formatJustificationBuilder,
  formatObjectiveClaimsList,
  insertClaimAfter,
  moveClaimToSection,
  numberedClaims,
  otherFactualitySection,
  removeClaimAt,
  updateClaimAt,
} from '../../src/domain/factualAccuracy';
import type {
  Claim,
  FactualAccuracyState,
  FactualitySectionKind,
} from '../../src/domain/factualAccuracy';

function claim(
  section: FactualitySectionKind,
  text: string,
  overrides: Partial<Claim> = {},
): Claim {
  return {
    section,
    text,
    classification: 'Objective',
    accuracy: 'Accurate',
    justification: '',
    sources: [],
    ...overrides,
  };
}

const claims: Claim[] = [
  claim('accountFactuality', 'Q3 revenue grew 12%', {
    justification: 'Matches the 10-K filing.',
    sources: [{ text: '10-K filing' }, { text: 'Earnings call' }],
  }),
  claim('accountFactuality', 'Churn improved', {
    classification: 'Subjective',
    accuracy: 'Inaccurate',
    justification: 'Churn was flat quarter over quarter.',
    sources: [{ text: 'CRM export' }],
  }),
];

const state: FactualAccuracyState = {
  finalRating: '4/5',
  finalJustification: 'One claim was off.',
};

const accountEntries = numberedClaims(claims, 'accountFactuality');

describe('claim accuracy options', () => {
  it('keeps the five accuracy choices in rising order for the tally', () => {
    expect(CLAIM_ACCURACIES).toEqual([
      'Inaccurate',
      'Unsupported',
      'Disputed',
      'Accurate',
      "Can't confidently assess",
    ]);
  });

  it('puts the weakest accuracy on the left and Accurate on the right', () => {
    expect(CLAIM_ACCURACY_OPTIONS).toEqual([
      { value: "Can't confidently assess", label: "Can't confidently assess" },
      { value: 'Inaccurate', label: 'Inaccurate' },
      { value: 'Unsupported', label: 'Unsupported' },
      { value: 'Disputed', label: 'Disputed' },
      { value: 'Accurate', label: 'Accurate' },
    ]);
  });
});

describe('factuality rating options', () => {
  it('maps every scale position to its output text', () => {
    expect(FACTUALITY_RATINGS).toEqual({
      '5/5': 'Completely Accurate',
      '4/5': 'Mostly Accurate',
      '3/5': 'Mixed Accuracy',
      '2/5': 'Inaccurate',
      '1/5': 'Cannot Confidently Assess',
    });
  });

  it('exposes options worst-first so the best rating sits on the right', () => {
    expect(FACTUALITY_OPTIONS.map((option) => option.value)).toEqual([
      '1/5',
      '2/5',
      '3/5',
      '4/5',
      '5/5',
    ]);
    expect(FACTUALITY_OPTIONS[4]).toEqual({ value: '5/5', label: 'Completely Accurate' });
  });

  it('renders an explicit fallback for an unselected rating', () => {
    expect(factualityRatingLabel('')).toBe('[Not Rated]');
    expect(factualityRatingLabel('1/5')).toBe('Cannot Confidently Assess');
  });
});

describe('the claim sequence', () => {
  it('numbers each claim from its place in the one worksheet list', () => {
    const worksheet: Claim[] = [
      claim('accountFactuality', 'One'),
      claim('worldFactCorrectness', 'Two'),
      claim('accountFactuality', 'Three'),
    ];

    expect(numberedClaims(worksheet, 'accountFactuality')).toEqual([
      { claim: worksheet[0], number: 1 },
      { claim: worksheet[2], number: 3 },
    ]);
    expect(numberedClaims(worksheet, 'worldFactCorrectness')).toEqual([
      { claim: worksheet[1], number: 2 },
    ]);
  });

  it('files a moved claim under the other section and keeps its number', () => {
    const worksheet: Claim[] = [
      claim('accountFactuality', 'One'),
      claim('accountFactuality', 'Two'),
      claim('accountFactuality', 'Three'),
    ];

    const moved = moveClaimToSection(worksheet, 2, 'worldFactCorrectness');

    expect(numberedClaims(moved, 'accountFactuality').map((entry) => entry.number)).toEqual([
      1, 3,
    ]);
    expect(numberedClaims(moved, 'worldFactCorrectness')).toEqual([
      { claim: moved[1], number: 2 },
    ]);
    expect(moved[1]?.text).toBe('Two');
  });

  it('names the other section', () => {
    expect(otherFactualitySection('accountFactuality')).toBe('worldFactCorrectness');
    expect(otherFactualitySection('worldFactCorrectness')).toBe('accountFactuality');
    expect(FACTUALITY_SECTIONS).toEqual(['accountFactuality', 'worldFactCorrectness']);
  });

  it('appends a new claim to the end of the given section', () => {
    const added = appendClaim(claims, 'worldFactCorrectness');

    expect(added).toHaveLength(3);
    expect(added[2]).toEqual(createEmptyClaim('worldFactCorrectness'));
  });

  it('inserts an empty claim directly after the given number', () => {
    const result = insertClaimAfter(claims, 1, 'accountFactuality');

    expect(result.map((entry) => entry.text)).toEqual([
      'Q3 revenue grew 12%',
      '',
      'Churn improved',
    ]);
    expect(result[1]).toEqual(createEmptyClaim('accountFactuality'));
  });

  it('pushes every later claim down one number, in both sections', () => {
    const worksheet: Claim[] = [
      claim('accountFactuality', 'One'),
      claim('worldFactCorrectness', 'Two'),
      claim('accountFactuality', 'Three'),
    ];

    const result = insertClaimAfter(worksheet, 1, 'accountFactuality');

    expect(numberedClaims(result, 'worldFactCorrectness')[0]?.number).toBe(3);
    // The fresh claim joins the section of the claim before it.
    expect(numberedClaims(result, 'accountFactuality').map((entry) => entry.number)).toEqual([
      1, 2, 4,
    ]);
  });

  it('appends when the given claim is the last one', () => {
    expect(insertClaimAfter(claims, 2, 'accountFactuality').map((entry) => entry.text)).toEqual([
      'Q3 revenue grew 12%',
      'Churn improved',
      '',
    ]);
  });

  it('leaves the original claim list untouched', () => {
    insertClaimAfter(claims, 1, 'accountFactuality');
    removeClaimAt(claims, 1);
    moveClaimToSection(claims, 1, 'worldFactCorrectness');

    expect(claims.map((entry) => entry.section)).toEqual([
      'accountFactuality',
      'accountFactuality',
    ]);
    expect(claims).toHaveLength(2);
  });

  it('removes the given claim and closes the gap', () => {
    const worksheet: Claim[] = [
      claim('accountFactuality', 'One'),
      claim('accountFactuality', 'Two'),
      claim('worldFactCorrectness', 'Three'),
    ];

    const result = removeClaimAt(worksheet, 2);

    expect(result.map((entry) => entry.text)).toEqual(['One', 'Three']);
    expect(numberedClaims(result, 'worldFactCorrectness')[0]?.number).toBe(2);
  });

  it('updates only the claim with the given number', () => {
    const result = updateClaimAt(claims, 2, { accuracy: 'Disputed' });

    expect(result[0]?.accuracy).toBe('Accurate');
    expect(result[1]?.accuracy).toBe('Disputed');
  });
});

describe('formatJustificationBuilder', () => {
  it('tallies the claims after they are listed and closes with the final rating', () => {
    expect(formatJustificationBuilder(accountEntries, state)).toBe(
      [
        'Claim 1: Q3 revenue grew 12%',
        '',
        'Objective - Accurate',
        'Justification: Matches the 10-K filing.',
        'Source 1: 10-K filing',
        'Source 2: Earnings call',
        '',
        'Claim 2: Churn improved',
        '',
        'Subjective - Inaccurate',
        'Justification: Churn was flat quarter over quarter.',
        'Source 1: CRM export',
        '',
        'The response contains 2 claim(s):',
        '- 1 Inaccurate',
        '- 0 Unsupported',
        '- 0 Disputed',
        '- 1 Accurate',
        "- 0 Can't confidently assess",
        '',
        'Final Rating: Mostly Accurate',
        'Final Justification: One claim was off.',
      ].join('\n'),
    );
  });

  it('prints each claim with its own worksheet number', () => {
    const worksheet: Claim[] = [
      claim('accountFactuality', 'Account one'),
      claim('worldFactCorrectness', 'World two'),
      claim('accountFactuality', 'Account three'),
    ];

    const output = formatJustificationBuilder(numberedClaims(worksheet, 'accountFactuality'), state);

    expect(output).toContain('Claim 1: Account one');
    expect(output).toContain('Claim 3: Account three');
    expect(output).not.toContain('Claim 2: Account three');
  });

  it('never outputs the numeric (x/5) rating prefix', () => {
    expect(formatJustificationBuilder(accountEntries, state)).not.toMatch(/\d\/5/);
  });

  it('falls back to [Not Rated] when no final rating is selected', () => {
    const output = formatJustificationBuilder([], {
      finalRating: '',
      finalJustification: '',
    });

    expect(output).toBe(['Final Rating: [Not Rated]', 'Final Justification: '].join('\n'));
  });

  it('tallies every accuracy in rising order, zeros included', () => {
    const tallyClaims: Claim[] = [
      'Inaccurate',
      'Unsupported',
      'Disputed',
      "Can't confidently assess",
      '',
    ].map((accuracy) => claim('accountFactuality', 'claim', { accuracy: accuracy as Claim['accuracy'] }));

    expect(formatClaimSummary(tallyClaims)).toBe(
      [
        'The response contains 5 claim(s):',
        '- 1 Inaccurate',
        '- 1 Unsupported',
        '- 1 Disputed',
        '- 0 Accurate',
        "- 1 Can't confidently assess",
      ].join('\n'),
    );
  });

  it('leaves the tally out when the section has no claims', () => {
    const output = formatJustificationBuilder([], {
      finalRating: '5/5',
      finalJustification: 'Nothing claimed.',
    });

    expect(output).not.toContain('claim(s)');
  });

  it('omits source lines for a claim without sources', () => {
    const output = formatJustificationBuilder(
      numberedClaims(
        [claim('worldFactCorrectness', 'No sources yet', { justification: 'Pending verification.' })],
        'worldFactCorrectness',
      ),
      { finalRating: '5/5', finalJustification: 'Verified.' },
    );

    expect(output).not.toContain('Source 1:');
    expect(output).toContain('Final Rating: Completely Accurate');
  });
});

describe('predefined claim justifications', () => {
  it('lists the five openers in the specified order', () => {
    expect(CLAIM_JUSTIFICATION_PRESETS).toEqual([
      "Agent's log confirms it.",
      "Agent's log and a screenshot in it confirm it.",
      "Agent's logs and screenshots in them confirm it.",
      "Agent's log and the content in it confirm it.",
      "Agent's logs and the content in them confirm it.",
    ]);
  });

  it('seeds the section-specific justification when nothing can be assessed', () => {
    expect(claimJustificationForAccuracy("Can't confidently assess", 'worldFactCorrectness')).toBe(
      'No world fact can be checked for this claim.',
    );
    expect(claimJustificationForAccuracy("Can't confidently assess", 'accountFactuality')).toBe(
      'No tool call can be checked for this claim.',
    );
  });

  it('leaves the existing justification alone for every other accuracy', () => {
    expect(claimJustificationForAccuracy('Accurate', 'worldFactCorrectness')).toBeNull();
    expect(claimJustificationForAccuracy('', 'accountFactuality')).toBeNull();
  });
});

describe('cannot-assess final justification', () => {
  it('seeds a section-specific final justification for 1/5', () => {
    expect(finalJustificationForRating('1/5', 'worldFactCorrectness')).toBe(
      'No world fact to check here.',
    );
    expect(finalJustificationForRating('1/5', 'accountFactuality')).toBe(
      'No tool call to check here.',
    );
    expect(FINAL_CANNOT_ASSESS_JUSTIFICATIONS.worldFactCorrectness).toBe(
      'No world fact to check here.',
    );
    expect(CLAIM_CANNOT_ASSESS_JUSTIFICATIONS.accountFactuality).toBe(
      'No tool call can be checked for this claim.',
    );
  });

  it('seeds the account factuality justification for a completely accurate rating', () => {
    expect(finalJustificationForRating('5/5', 'accountFactuality')).toBe(
      'I have rated the response as completely accurate, as claims made by the agent have been verified using its logs, content and screenshots in them.',
    );
  });

  it('leaves the world fact justification alone for a completely accurate rating', () => {
    expect(finalJustificationForRating('5/5', 'worldFactCorrectness')).toBeNull();
  });

  it('leaves the existing final justification alone for every other rating', () => {
    expect(finalJustificationForRating('4/5', 'accountFactuality')).toBeNull();
    expect(finalJustificationForRating('2/5', 'worldFactCorrectness')).toBeNull();
    expect(finalJustificationForRating('', 'accountFactuality')).toBeNull();
  });
});

describe('formatObjectiveClaimsList', () => {
  const listClaims: Claim[] = [
    claim('accountFactuality', 'Revenue grew 12%'),
    claim('accountFactuality', 'Churn fell sharply', { classification: 'Subjective' }),
    claim('accountFactuality', '   '),
    claim('accountFactuality', 'Revenue\n  grew   12% on renewals'),
  ];

  it('keeps only objective claims with non-blank text, each with its own number', () => {
    expect(formatObjectiveClaimsList(listClaims)).toBe(
      ['Claim 1: Revenue grew 12%', 'Claim 4: Revenue grew 12% on renewals'].join('\n\n'),
    );
  });

  it('takes objective claims from both sections in worksheet order', () => {
    const worksheet: Claim[] = [
      claim('accountFactuality', 'Alpha'),
      claim('worldFactCorrectness', 'Beta'),
      claim('accountFactuality', 'Gamma', { classification: 'Subjective' }),
      claim('worldFactCorrectness', 'Delta'),
    ];

    expect(formatObjectiveClaimsList(worksheet)).toBe(
      ['Claim 1: Alpha', 'Claim 2: Beta', 'Claim 4: Delta'].join('\n\n'),
    );
  });

  it('returns an empty string when no objective claims exist', () => {
    expect(formatObjectiveClaimsList([])).toBe('');
    expect(
      formatObjectiveClaimsList([
        claim('accountFactuality', 'Soft claim', { classification: 'Subjective' }),
      ]),
    ).toBe('');
  });
});
