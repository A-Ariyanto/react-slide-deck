type Props = {
  isOpen: boolean;
  isSaving: boolean;
  slideType: "solid" | "gradient" | "image";
  slidePrimaryColor: string;
  slideSecondaryColor: string;
  slideImageUrl: string;
  defaultType: "solid" | "gradient" | "image";
  defaultPrimaryColor: string;
  defaultSecondaryColor: string;
  defaultImageUrl: string;
  onSlideTypeChange: (_value: "solid" | "gradient" | "image") => void;
  onSlidePrimaryColorChange: (_value: string) => void;
  onSlideSecondaryColorChange: (_value: string) => void;
  onSlideImageUrlChange: (_value: string) => void;
  onDefaultTypeChange: (_value: "solid" | "gradient" | "image") => void;
  onDefaultPrimaryColorChange: (_value: string) => void;
  onDefaultSecondaryColorChange: (_value: string) => void;
  onDefaultImageUrlChange: (_value: string) => void;
  onCancel: () => void;
  onSave: () => void;
};

/**
 * A modal dialog for editing the background of a presentation slide. It allows users to choose between
 * solid color, gradient, or image backgrounds for both the current slide and default slide style. The
 * modal is accessible and provides inputs for colors and image URLs based on the selected background type.
 */
const PresentationBackgroundModal = ({
  isOpen,
  isSaving,
  slideType,
  slidePrimaryColor,
  slideSecondaryColor,
  slideImageUrl,
  defaultType,
  defaultPrimaryColor,
  defaultSecondaryColor,
  defaultImageUrl,
  onSlideTypeChange,
  onSlidePrimaryColorChange,
  onSlideSecondaryColorChange,
  onSlideImageUrlChange,
  onDefaultTypeChange,
  onDefaultPrimaryColorChange,
  onDefaultSecondaryColorChange,
  onDefaultImageUrlChange,
  onCancel,
  onSave,
}: Props) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 px-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="background-picker-heading"
        className="w-full max-w-md rounded-xl bg-white p-6 shadow-lg"
      >
        <h2
          id="background-picker-heading"
          className="text-lg font-semibold text-slate-900"
        >
          Slide Background
        </h2>

        <div className="mt-4 space-y-3">
          <label className="block text-sm font-medium text-slate-700">
            Current Slide Style
            <select
              value={slideType}
              onChange={(e) =>
                onSlideTypeChange(
                  e.target.value as "solid" | "gradient" | "image",
                )
              }
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="solid">Solid</option>
              <option value="gradient">Gradient</option>
              <option value="image">Image</option>
            </select>
          </label>

          {slideType !== "image" && (
            <label className="block text-sm font-medium text-slate-700">
              Current Slide Primary Color
              <input
                type="color"
                value={slidePrimaryColor}
                onChange={(e) => onSlidePrimaryColorChange(e.target.value)}
                className="mt-1 h-10 w-full rounded-md border border-slate-300 bg-white p-1"
              />
            </label>
          )}

          {slideType === "gradient" && (
            <label className="block text-sm font-medium text-slate-700">
              Current Slide Secondary Color
              <input
                type="color"
                value={slideSecondaryColor}
                onChange={(e) => onSlideSecondaryColorChange(e.target.value)}
                className="mt-1 h-10 w-full rounded-md border border-slate-300 bg-white p-1"
              />
            </label>
          )}

          {slideType === "image" && (
            <label className="block text-sm font-medium text-slate-700">
              Current Slide Image URL
              <input
                type="url"
                value={slideImageUrl}
                onChange={(e) => onSlideImageUrlChange(e.target.value)}
                placeholder="https://example.com/background.jpg"
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </label>
          )}

          <label className="block text-sm font-medium text-slate-700">
            Default Slide Style
            <select
              value={defaultType}
              onChange={(e) =>
                onDefaultTypeChange(
                  e.target.value as "solid" | "gradient" | "image",
                )
              }
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="solid">Solid</option>
              <option value="gradient">Gradient</option>
              <option value="image">Image</option>
            </select>
          </label>

          {defaultType !== "image" && (
            <label className="block text-sm font-medium text-slate-700">
              Default Slide Primary Color
              <input
                type="color"
                value={defaultPrimaryColor}
                onChange={(e) => onDefaultPrimaryColorChange(e.target.value)}
                className="mt-1 h-10 w-full rounded-md border border-slate-300 bg-white p-1"
              />
            </label>
          )}

          {defaultType === "gradient" && (
            <label className="block text-sm font-medium text-slate-700">
              Default Slide Secondary Color
              <input
                type="color"
                value={defaultSecondaryColor}
                onChange={(e) => onDefaultSecondaryColorChange(e.target.value)}
                className="mt-1 h-10 w-full rounded-md border border-slate-300 bg-white p-1"
              />
            </label>
          )}

          {defaultType === "image" && (
            <label className="block text-sm font-medium text-slate-700">
              Default Slide Image URL
              <input
                type="url"
                value={defaultImageUrl}
                onChange={(e) => onDefaultImageUrlChange(e.target.value)}
                placeholder="https://example.com/background.jpg"
                className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
              />
            </label>
          )}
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
            {isSaving ? "Saving..." : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PresentationBackgroundModal;
