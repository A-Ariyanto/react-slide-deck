type Props = {
  isOpen: boolean;
  isCreating: boolean;
  name: string;
  description: string;
  thumbnail: string;
  onNameChange: (_value: string) => void;
  onDescriptionChange: (_value: string) => void;
  onThumbnailChange: (_value: string) => void;
  onClose: () => void;
  onCreate: () => void;
};

/**
 * Renders a modal dialog for creating a new presentation. It includes form fields for the presentation name,
 * description, and thumbnail URL, along with "Create" and "Close" buttons. The modal is only visible when `isOpen` is true, and the "Create" button is disabled while a creation operation is in progress.
 */
const DashboardCreatePresentationModal = ({
  isOpen,
  isCreating,
  name,
  description,
  thumbnail,
  onNameChange,
  onDescriptionChange,
  onThumbnailChange,
  onClose,
  onCreate,
}: Props) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-presentation-title"
        className="w-full max-w-md rounded-xl bg-white p-6 shadow-lg"
      >
        <h2
          id="create-presentation-title"
          className="text-xl font-semibold text-slate-900"
        >
          Create Presentation
        </h2>
        <div className="mt-4 space-y-3">
          <div>
            <label
              htmlFor="presentation-name"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Name
            </label>
            <input
              id="presentation-name"
              type="text"
              value={name}
              onChange={(e) => onNameChange(e.target.value)}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
            />
          </div>
          <div>
            <label
              htmlFor="presentation-description"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Description
            </label>
            <textarea
              id="presentation-description"
              value={description}
              onChange={(e) => onDescriptionChange(e.target.value)}
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
            />
          </div>
          <div>
            <label
              htmlFor="presentation-thumbnail"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Thumbnail URL
            </label>
            <input
              id="presentation-thumbnail"
              type="url"
              value={thumbnail}
              onChange={(e) => onThumbnailChange(e.target.value)}
              placeholder="https://example.com/image.png"
              className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-500 focus:ring-2 focus:ring-slate-200"
            />
          </div>
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={isCreating}
            className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-60"
          >
            Close
          </button>
          <button
            type="button"
            onClick={onCreate}
            disabled={isCreating}
            className="rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-60"
          >
            {isCreating ? "Creating..." : "Create"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DashboardCreatePresentationModal;
