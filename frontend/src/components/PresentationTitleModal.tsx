type Props = {
  isOpen: boolean;
  value: string;
  isSaving: boolean;
  onChange: (_value: string) => void;
  onCancel: () => void;
  onSave: () => void;
};

/**
 * A modal component that allows users to edit the title of a presentation. It includes an input
 * field for the title and buttons to save or cancel changes.
 */
const PresentationTitleModal = ({
  isOpen,
  value,
  isSaving,
  onChange,
  onCancel,
  onSave,
}: Props) => {
  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-title-heading"
        className="w-full max-w-md rounded-xl bg-white p-6"
      >
        <h2 id="edit-title-heading" className="text-lg font-semibold">
          Edit Title
        </h2>
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="mt-3 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
        />
        <div className="mt-4 flex justify-end gap-2">
          <button type="button" onClick={onCancel} disabled={isSaving}>
            Cancel
          </button>
          <button type="button" onClick={onSave} disabled={isSaving}>
            {isSaving ? "Saving..." : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PresentationTitleModal;
