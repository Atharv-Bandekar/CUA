import { useState } from 'react';
import { formatFinalSummary, type ResponseLabel } from '../../domain/finalSummary';
import { factualityRatingLabel } from '../../domain/factualAccuracy';
import { responseExperienceRatingLabel } from '../../domain/responseExperience';
import { taskCompletionRatingLabel } from '../../domain/taskCompletion';
import type { RequiredField } from '../../domain/validation';
import { useEvaluationStore } from '../../state/useEvaluationStore';
import { CopyButton } from '../CopyButton';

interface SummaryRow {
  id: string;
  name: string;
  label: string;
}

export function FinalSummaryView() {
  const state = useEvaluationStore();
  const [responseLabel, setResponseLabel] = useState<ResponseLabel>('A');

  const rows: SummaryRow[] = [
    {
      id: 'taskCompletion',
      name: 'Task Completion',
      label: taskCompletionRatingLabel(state.taskCompletion.finalRating),
    },
    {
      id: 'worldFactCorrectness',
      name: 'World Fact Correctness',
      label: factualityRatingLabel(state.worldFactCorrectness.finalRating),
    },
    {
      id: 'accountFactuality',
      name: 'Account Factuality',
      label: factualityRatingLabel(state.accountFactuality.finalRating),
    },
    {
      id: 'responseExperience',
      name: 'Response Experience',
      label: responseExperienceRatingLabel(state.responseExperience.rating),
    },
  ];

  const output = formatFinalSummary(state, responseLabel);
  // A section that has not been rated is the only thing the summary can miss.
  const missing: RequiredField[] = rows
    .filter((row) => row.label === '[Not Rated]')
    .map((row) => ({ id: row.id, label: `${row.name} rating` }));

  return (
    <div className="flex flex-col gap-5">
      <section className="min-w-0 space-y-3">
        <h2 className="field-title">Nudge response</h2>
        <p className="text-[12px] leading-relaxed text-muted">
          Which response of the pair are you scoring? This only changes the copied heading.
        </p>

        <div
          className="inline-flex gap-1 rounded-full bg-panel p-1"
          role="group"
          aria-label="Response being scored"
        >
          {(['A', 'B'] as const).map((label) => (
            <button
              key={label}
              type="button"
              aria-pressed={responseLabel === label}
              onClick={() => setResponseLabel(label)}
              className={`status-pill ${
                responseLabel === label
                  ? 'bg-panel-raised text-ink'
                  : 'text-muted hover:text-ink'
              }`}
            >
              Response {label}
            </button>
          ))}
        </div>
      </section>

      <section className="min-w-0 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="field-title">Response {responseLabel} Scores:</h2>
          <CopyButton text={output} label="Copy Final Summary" missing={missing} />
        </div>

        <ul className="space-y-1.5">
          {rows.map((row) => {
            const missing = row.label === '[Not Rated]';

            return (
              <li
                key={row.id}
                data-testid={`summary-row-${row.id}`}
                data-missing={missing ? 'true' : 'false'}
                className={`flex items-start justify-between gap-3 rounded-[14px] px-3.5 py-3 text-[13px] ${
                  missing ? 'bg-warn/10 ring-1 ring-warn/40' : 'bg-panel'
                }`}
              >
                <span className="min-w-0 break-words text-muted">{row.name}</span>
                <span
                  className={`shrink-0 text-right font-medium ${
                    missing ? 'text-warn' : 'text-ink'
                  }`}
                >
                  {row.label}
                </span>
              </li>
            );
          })}
        </ul>

        <p className="text-[12px] text-muted">
          Ratings sync live from the four scoring tabs. Highlighted rows still need a rating.
        </p>
      </section>

      <section className="min-w-0 space-y-3">
        <h2 className="field-title">Live output</h2>
        <pre data-testid="final-summary-output" className="output-box">
          {output}
        </pre>
      </section>
    </div>
  );
}
