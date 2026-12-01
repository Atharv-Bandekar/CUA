import { Sparkles } from 'lucide-react';
import { pluralize } from '../../domain/format';
import {
  taskCompletionRatingLabel,
  type TaskCompletionCondition,
} from '../../domain/taskCompletion';
import { isFieldRequired, requiredTaskCompletionFields } from '../../domain/validation';
import { evaluationStore, useEvaluationStore } from '../../state/useEvaluationStore';
import { RemovableFieldRow } from '../RemovableFieldRow';
import { RequiredBadge } from '../RequiredBadge';
import { RequirementsBanner } from '../RequirementsBanner';
import { FinalRatingTrack } from './FinalRatingTrack';
import { InfrastructureIssuesSection } from './InfrastructureIssuesSection';
import { StatusPills } from './StatusPills';
import { TaskCompletionPreview } from './TaskCompletionPreview';

export function TaskCompletionView() {
  const { taskCompletion } = useEvaluationStore();
  const conditions = taskCompletion.conditions;
  // The justification is plain text. With no separate list it is the only place
  // the issues are described, so Add Issue writes the template straight into it
  // and nothing has to be composed or parsed back.
  const justificationValue = taskCompletion.justification;
  const missing = requiredTaskCompletionFields(taskCompletion);
  const needs = (id: string): boolean => isFieldRequired(missing, id);

  function addCondition(): void {
    evaluationStore.updateTaskCompletion({
      conditions: [...conditions, { text: '', status: '' }],
    });
  }

  function updateCondition(index: number, patch: Partial<TaskCompletionCondition>): void {
    evaluationStore.updateTaskCompletion({
      conditions: conditions.map((condition, position) =>
        position === index ? { ...condition, ...patch } : condition,
      ),
    });
  }

  function removeCondition(index: number): void {
    evaluationStore.updateTaskCompletion({
      conditions: conditions.filter((_condition, position) => position !== index),
    });
  }

  function insertStarter(): void {
    if (taskCompletion.finalRating === '') {
      return;
    }

    const starter = `I have rated the response as ${taskCompletionRatingLabel(taskCompletion.finalRating)} as the agent has `;
    const existing = taskCompletion.justification;
    evaluationStore.updateTaskCompletion({
      justification:
        existing.trim() === '' ? starter : `${existing.replace(/\s+$/, '')} ${starter}`,
    });
  }

  return (
    <div className="flex flex-col gap-5">
      <RequirementsBanner missing={missing} />

      <section className="min-w-0 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <label htmlFor="task-main-goal" className="field-title">
            Main Goal
          </label>
          <span className="flex shrink-0 items-center gap-2">
            {needs('taskCompletion.mainGoal') ? <RequiredBadge /> : null}
            <span className="text-[12px] text-muted">
              {pluralize(conditions.length, 'condition')}
            </span>
          </span>
        </div>

        <div
          className={`field-card${needs('taskCompletion.mainGoal') ? ' ring-1 ring-warn/40' : ''}`}
        >
          <textarea
            id="task-main-goal"
            rows={1}
            className="field-plain mt-0"
            placeholder="What was the agent asked to do?"
            value={taskCompletion.mainGoal}
            onChange={(event) =>
              evaluationStore.updateTaskCompletion({ mainGoal: event.target.value })
            }
          />
        </div>

        <div>
          <div className="flex items-center gap-2">
            <span className="field-caption">Main goal status</span>
            {needs('taskCompletion.mainGoalStatus') ? <RequiredBadge /> : null}
          </div>
          <div className="mt-2">
            <StatusPills
              label="Main goal status"
              value={taskCompletion.mainGoalStatus}
              onChange={(mainGoalStatus) =>
                evaluationStore.updateTaskCompletion({ mainGoalStatus })
              }
            />
          </div>
        </div>
      </section>

      <section className="min-w-0 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="field-title">Conditions</h2>
          <span className="flex shrink-0 items-center gap-2">
            {needs('taskCompletion.conditions') ? <RequiredBadge /> : null}
            <span className="text-[12px] text-muted">
              {conditions.length === 0 ? 'None yet' : 'Numbered automatically'}
            </span>
          </span>
        </div>

        {conditions.length === 0 ? (
          <p className="rounded-[14px] border border-dashed border-line px-3 py-5 text-center text-[13px] leading-relaxed text-muted">
            No conditions yet. Add one below and set its status.
          </p>
        ) : (
          <ul className="space-y-3">
            {conditions.map((condition, index) => (
              <RemovableFieldRow
                key={index}
                label="condition"
                index={index + 1}
                onRemove={() => removeCondition(index)}
              >
                <div
                  className={`field-card space-y-2${needs(`taskCompletion.condition.${index}.text`) ? ' ring-1 ring-warn/40' : ''}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="field-caption">Condition {index + 1}</span>
                    {needs(`taskCompletion.condition.${index}.text`) ? <RequiredBadge /> : null}
                  </div>
                  <textarea
                    rows={1}
                    className="field-plain mt-0"
                    aria-label={`Condition ${index + 1} text`}
                    placeholder="What needed to be true?"
                    value={condition.text}
                    onChange={(event) => updateCondition(index, { text: event.target.value })}
                  />
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusPills
                      label={`Condition ${index + 1} status`}
                      value={condition.status}
                      onChange={(status) => updateCondition(index, { status })}
                    />
                    {needs(`taskCompletion.condition.${index}.status`) ? <RequiredBadge /> : null}
                  </div>
                </div>
              </RemovableFieldRow>
            ))}
          </ul>
        )}

        <div>
          <button type="button" onClick={addCondition} className="add-button">
            + Add Condition
          </button>
        </div>
      </section>

      <InfrastructureIssuesSection
        issues={taskCompletion.infrastructureIssues}
        justification={taskCompletion.justification}
        separateList={taskCompletion.separateInfrastructureList}
      />

      <section className="min-w-0 space-y-3">
        <div className="flex items-center gap-2">
          <h2 className="field-title">Final Rating</h2>
          {needs('taskCompletion.finalRating') ? <RequiredBadge /> : null}
        </div>
        <FinalRatingTrack
          value={taskCompletion.finalRating}
          onChange={(finalRating) => evaluationStore.updateTaskCompletion({ finalRating })}
        />

        <div className="flex items-end justify-between gap-3 pt-2">
          <div className="flex items-center gap-2">
            <label htmlFor="task-justification" className="field-caption">
              Justification
            </label>
            {needs('taskCompletion.justification') ? <RequiredBadge /> : null}
          </div>
          <button
            type="button"
            onClick={insertStarter}
            disabled={taskCompletion.finalRating === ''}
            title={
              taskCompletion.finalRating === ''
                ? 'Select a final rating first'
                : `I have rated the response as ${taskCompletionRatingLabel(taskCompletion.finalRating)} as the agent has `
            }
            className="add-button disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Sparkles aria-hidden="true" size={14} />
            Starter
          </button>
        </div>

        <div
          className={`field-card${needs('taskCompletion.justification') ? ' ring-1 ring-warn/40' : ''}`}
        >
          <textarea
            id="task-justification"
            className="field-plain mt-0"
            rows={3}
            placeholder="Why did the response earn this rating?"
            value={justificationValue}
            onChange={(event) =>
              evaluationStore.updateTaskCompletion({ justification: event.target.value })
            }
          />
        </div>
      </section>

      <TaskCompletionPreview state={taskCompletion} missing={missing} />
    </div>
  );
}
