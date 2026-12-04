import { formatTaskCompletion, type TaskCompletionState } from '../../domain/taskCompletion';
import type { RequiredField } from '../../domain/validation';
import { CopyButton } from '../CopyButton';

export interface TaskCompletionPreviewProps {
  state: TaskCompletionState;
  /** Fields still empty; copying asks for a confirmation while any are left. */
  missing?: readonly RequiredField[];
}

export function TaskCompletionPreview({ state, missing }: TaskCompletionPreviewProps) {
  const output = formatTaskCompletion(state);

  return (
    <section className="min-w-0 space-y-3 pt-1">
      <div className="flex items-center justify-between gap-3">
        <h2 className="field-title">Live output</h2>
        <CopyButton text={output} label="Copy Task Completion" missing={missing} />
      </div>

      <pre data-testid="task-completion-output" className="output-box">
        {output}
      </pre>
    </section>
  );
}
