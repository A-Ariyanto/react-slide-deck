type Props = {
  isOpen: boolean;
  isDeleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

/**
 * A modal dialog for confirming the deletion of a presentation. It prompts the user with a simple
 * "Are you sure?" message and provides "Yes" and "No" buttons to confirm or cancel the action.
 * The modal is accessible and prevents interaction with the background content while open.
 */
const PresentationDeleteModal = ({
  isOpen,
  isDeleting,
  onCancel,
  onConfirm,
}: Props) => {
  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-presentation-heading"
        className="w-full max-w-sm rounded-xl bg-white p-6"
      >
        <p id="delete-presentation-heading" className="text-base font-medium">
          Are you sure?
        </p>
        <div className="mt-4 flex justify-end gap-2">
          <button type="button" onClick={onCancel} disabled={isDeleting}>
            No
          </button>
          <button type="button" onClick={onConfirm} disabled={isDeleting}>
            {isDeleting ? "Deleting..." : "Yes"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PresentationDeleteModal;
