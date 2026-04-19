type Props = {
  isOpen: boolean;
  isSaving: boolean;
  heading?: string;
  submitLabel?: string;
  showSizeInputs?: boolean;
  width: string;
  height: string;
  imageUrl: string;
  alt: string;
  onWidthChange: (_value: string) => void;
  onHeightChange: (_value: string) => void;
  onImageUrlChange: (_value: string) => void;
  onAltChange: (_value: string) => void;
  onImageFileChange: (_file: File | null) => void;
  onCancel: () => void;
  onSave: () => void;
};

/**
 * A modal dialog for adding an image to a presentation. It includes inputs for width, height, image URL, alt text,
 */
const PresentationAddImageModal = ({
  isOpen,
  isSaving,
  heading = "Add Image",
  submitLabel = "Add",
  showSizeInputs = true,
  width,
  height,
  imageUrl,
  alt,
  onWidthChange,
  onHeightChange,
  onImageUrlChange,
  onAltChange,
  onImageFileChange,
  onCancel,
  onSave,
}: Props) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-image-heading"
        className="w-full max-w-md rounded-xl bg-white p-6 shadow-lg"
      >
        <h2
          id="add-image-heading"
          className="text-lg font-semibold text-slate-900"
        >
          {heading}
        </h2>

        <div className="mt-4 space-y-3">
          {showSizeInputs && (
            <div className="grid grid-cols-2 gap-3">
              <label className="text-sm font-medium text-slate-700">
                Width (%)
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={width}
                  onChange={(e) => onWidthChange(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
              </label>
              <label className="text-sm font-medium text-slate-700">
                Height (%)
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={height}
                  onChange={(e) => onHeightChange(e.target.value)}
                  className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                />
              </label>
            </div>
          )}

          <label className="block text-sm font-medium text-slate-700">
            Image URL
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => onImageUrlChange(e.target.value)}
              placeholder="https://example.com/image.png"
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </label>

          <label className="block text-sm font-medium text-slate-700">
            Or Upload Image
            <input
              type="file"
              accept="image/*"
              onChange={(e) => onImageFileChange(e.target.files?.[0] ?? null)}
              className="mt-1 block w-full text-sm text-slate-700"
            />
          </label>

          <label className="block text-sm font-medium text-slate-700">
            Alt Description
            <input
              type="text"
              value={alt}
              onChange={(e) => onAltChange(e.target.value)}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </label>
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={isSaving}
            className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onSave}
            disabled={isSaving}
            className="rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-60"
          >
            {isSaving ? "Saving..." : submitLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PresentationAddImageModal;
