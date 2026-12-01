import { Check, ClipboardCopy, TriangleAlert } from 'lucide-react';
import { useEffect, useState } from 'react';
import { copyText } from '../adapters/clipboard';
import { pluralize } from '../domain/format';
import type { RequiredField } from '../domain/validation';

type CopyStatus = 'idle' | 'copied' | 'failed';

export interface CopyButtonProps {
  /** Text handed to the clipboard adapter. */
  text: string;
  /** Label shown before the first copy attempt. */
  label: string;
  /**
   * Fields this section still needs. When any are left the first press asks for
   * a confirmation instead of copying straight away.
   */
  missing?: readonly RequiredField[];
}

const RESET_MS = 1_800;

/** Copy action with idle/copied/failed feedback, shared by every output card. */
export function CopyButton({ text, label, missing = [] }: CopyButtonProps) {
  const [status, setStatus] = useState<CopyStatus>('idle');
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    if (status === 'idle') {
      return;
    }

    const handle = window.setTimeout(() => setStatus('idle'), RESET_MS);
    return () => window.clearTimeout(handle);
  }, [status]);

  async function copy(): Promise<void> {
    const copied = await copyText(text);
    setStatus(copied ? 'copied' : 'failed');
    setConfirming(false);
  }

  if (confirming) {
    return (
      <span className="flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          onClick={() => {
            void copy();
          }}
          className="pill-button ring-1 ring-warn/50"
          title={`${pluralize(missing.length, 'required field')} still empty`}
        >
          <TriangleAlert aria-hidden="true" size={14} className="text-warn" />
          Copy anyway
        </button>
        <button type="button" onClick={() => setConfirming(false)} className="pill-button">
          Cancel
        </button>
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={() => {
        if (missing.length > 0) {
          setConfirming(true);
          return;
        }

        void copy();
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
      {status === 'copied' ? 'Copied' : status === 'failed' ? 'Copy failed' : label}
    </button>
  );
}
