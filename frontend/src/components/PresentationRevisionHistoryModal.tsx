import type { PresentationHistoryEntry } from "../services/store";

type Props = {
  isOpen: boolean;
  isSaving: boolean;
  history: PresentationHistoryEntry[];
  onRestore: (_index: number) => void;
  onClose: () => void;
};

/**
 * A modal dialog for viewing and restoring presentation revision history.
 */
const formatSavedAt = (savedAt: number): string => {
  return new Date(savedAt).toLocaleString();
};

/**
 * A modal dialog for viewing and restoring presentation revision history. It displays a list of saved
 * snapshots with their timestamps and provides a "Restore" button for each entry. The modal is accessible
 * and prevents interaction with the background content while open.
 */
const PresentationRevisionHistoryModal = ({
  isOpen,
  isSaving,
  history,
  onRestore,
  onClose,
}: Props) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="revision-history-heading"
        className="w-full max-w-2xl rounded-xl bg-white p-6 shadow-lg"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2
            id="revision-history-heading"
            className="text-lg font-semibold text-slate-900"
          >
            Revision History
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Close
          </button>
        </div>

        {history.length === 0 ? (
          <p className="text-sm text-slate-600">
            No revision snapshots available yet.
          </p>
        ) : (
          <ul className="max-h-96 space-y-2 overflow-auto">
            {[...history].reverse().map((entry, reverseIndex) => {
              const index = history.length - 1 - reverseIndex;
              return (
                <li
                  key={entry.savedAt}
                  className="flex items-center justify-between rounded-md border border-slate-200 px-3 py-2"
                >
                  <span className="text-sm text-slate-700">
                    Snapshot at {formatSavedAt(entry.savedAt)}
                  </span>
                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={() => onRestore(index)}
                    className="rounded-md bg-slate-900 px-3 py-1.5 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-60"
                  >
                    Restore
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
};

export default PresentationRevisionHistoryModal;
