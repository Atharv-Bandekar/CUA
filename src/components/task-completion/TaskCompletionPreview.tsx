import { Check, ClipboardCopy, TriangleAlert } from 'lucide-react';
import { useEffect, useState } from 'react';
import { copyText } from '../../adapters/clipboard';
import { formatTaskCompletion, type TaskCompletionState } from '../../domain/taskCompletion';

type CopyStatus = 'idle' | 'copied' | 'failed';

export interface TaskCompletionPreviewProps {
  state: TaskCompletionState;
}

export function TaskCompletionPreview({ state }: TaskCompletionPreviewProps) {
  const [status, setStatus] = useState<CopyStatus>('idle');
  const output = formatTaskCompletion(state);

  useEffect(() => {
    if (status === 'idle') {
      return;
    }

    const handle = window.setTimeout(() => setStatus('idle'), 1_800);
    return () => window.clearTimeout(handle);
  }, [status]);

  async function handleCopy(): Promise<void> {
    const copied = await copyText(output);
    setStatus(copied ? 'copied' : 'failed');
  }

  return (
    <section className="min-w-0 space-y-3 pt-1">
      <div className="flex items-center justify-between gap-3">
        <h2 className="field-title">Live output</h2>
        <button
          type="button"
          onClick={() => {
            void handleCopy();
          }}
          className="pill-button"
        >
          {status === 'copied' ? (
            <Check aria-hidden="true" size={14} className="text-accent" />
          ) : status === 'failed' ? (
            <TriangleAlert aria-hidden="true" size={14} className="text-warn" />
          ) : (
            <ClipboardCopy aria-hidden="true" size={14} />
          )}
          {status === 'copied'
            ? 'Copied'
            : status === 'failed'
              ? 'Copy failed'
              : 'Copy Task Completion'}
        </button>
      </div>

      <pre data-testid="task-completion-output" className="output-box">
        {output}
      </pre>
    </section>
  );
}
