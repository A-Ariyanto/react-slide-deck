type Props = {
  isOpen: boolean;
  presentationName: string;
  thumbnail: string;
  draftThumbnail: string;
  isSaving: boolean;
  onThumbnailChange: (_value: string) => void;
  onSaveThumbnail: () => void;
  onClearThumbnail: () => void;
  onClose: () => void;
};

/**
 * A modal component that allows users to view and edit the thumbnail of a presentation.
 * It includes an input field for the thumbnail URL, a preview of the current thumbnail, and
 * buttons to save changes or clear the thumbnail.
 */
const PresentationThumbnailSection = ({
  isOpen,
  presentationName,
  thumbnail,
  draftThumbnail,
  isSaving,
  onThumbnailChange,
  onSaveThumbnail,
  onClearThumbnail,
  onClose,
}: Props) => {
  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="thumbnail-modal-heading"
        className="mx-auto mt-8 w-full max-w-3xl rounded-xl bg-white p-6 shadow-lg"
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2
            id="thumbnail-modal-heading"
            className="text-lg font-semibold text-slate-900"
          >
            Edit Thumbnail
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-slate-300 px-3 py-1 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Close
          </button>
        </div>

        {thumbnail ? (
          <img
            src={thumbnail}
            alt={presentationName + " thumbnail"}
            className="mb-3 ml-auto mr-auto h-28 w-28 rounded-md object-cover"
          />
        ) : (
          <div
            className="mb-3 ml-auto mr-auto h-28 w-28 rounded-md bg-slate-300"
            aria-hidden="true"
          />
        )}

        <input
          type="url"
          value={draftThumbnail}
          onChange={(e) => onThumbnailChange(e.target.value)}
          placeholder="https://example.com/image.png"
          className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
        />

        <div className="mt-3 flex w-full items-center justify-between gap-3">
          <button
            type="button"
            onClick={onSaveThumbnail}
            disabled={isSaving}
            className="rounded-md border border-slate-400 px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isSaving ? "Saving..." : "Update Thumbnail"}
          </button>
          <button
            type="button"
            onClick={onClearThumbnail}
            disabled={isSaving}
            className="rounded-md border border-red-500 px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-70"
          >
            Clear
          </button>
        </div>
      </div>
    </div>
  );
};

export default PresentationThumbnailSection;
