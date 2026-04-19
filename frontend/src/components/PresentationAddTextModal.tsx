type Props = {
  isOpen: boolean;
  isSaving: boolean;
  heading?: string;
  submitLabel?: string;
  showSizeInputs?: boolean;
  width: string;
  height: string;
  text: string;
  fontSizeEm: string;
  color: string;
  fontFamily: string;
  onWidthChange: (_value: string) => void;
  onHeightChange: (_value: string) => void;
  onTextChange: (_value: string) => void;
  onFontSizeEmChange: (_value: string) => void;
  onColorChange: (_value: string) => void;
  onFontFamilyChange: (_value: string) => void;
  onCancel: () => void;
  onSave: () => void;
};

/**
 * A modal dialog for adding text to a presentation. It includes inputs for width, height, text content, font size, color, and font family.
 * The modal is accessible and can be customized with different headings and submit button labels.
 */
const PresentationAddTextModal = ({
  isOpen,
  isSaving,
  heading = "Add Text",
  submitLabel = "Add",
  showSizeInputs = true,
  width,
  height,
  text,
  fontSizeEm,
  color,
  fontFamily,
  onWidthChange,
  onHeightChange,
  onTextChange,
  onFontSizeEmChange,
  onColorChange,
  onFontFamilyChange,
  onCancel,
  onSave,
}: Props) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-text-heading"
        className="w-full max-w-md rounded-xl bg-white p-6 shadow-lg"
      >
        <h2
          id="add-text-heading"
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
            Text
            <textarea
              value={text}
              onChange={(e) => onTextChange(e.target.value)}
              className="mt-1 h-24 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="text-sm font-medium text-slate-700">
              Font Size (em)
              <input
                type="number"
                step="0.1"
                min="0"
                value={fontSizeEm}
                onChange={(e) => onFontSizeEmChange(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </label>
            <label className="text-sm font-medium text-slate-700">
              Font Family
              <select
                value={fontFamily}
                onChange={(e) => onFontFamilyChange(e.target.value)}
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="Arial, sans-serif">Sans</option>
                <option value="Georgia, serif">Serif</option>
                <option value="Courier New, monospace">Mono</option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="text-sm font-medium text-slate-700">
              Hex Color
              <input
                type="text"
                value={color}
                onChange={(e) => onColorChange(e.target.value)}
                placeholder="#111111"
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </label>
          </div>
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

export default PresentationAddTextModal;
