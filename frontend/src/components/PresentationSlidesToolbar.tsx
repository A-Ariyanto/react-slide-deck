import { useState } from "react";

type Props = {
  isSaving: boolean;
  onDeleteSlide: () => void;
  onAddSlide: () => void;
  onAddText: () => void;
  onAddImage: () => void;
  onAddVideo: () => void;
  onAddCode: () => void;
  onOpenBackgroundPicker: () => void;
  onOpenSlideControlPanel: () => void;
  onOpenPreview: () => void;
  onOpenRevisionHistory: () => void;
};

/**
 * A toolbar component for the presentation slides section. It provides buttons for adding text, images,
 * videos, and code to the current slide,
 */
const PresentationSlidesToolbar = ({
  isSaving,
  onDeleteSlide,
  onAddSlide,
  onAddText,
  onAddImage,
  onAddVideo,
  onAddCode,
  onOpenBackgroundPicker,
  onOpenSlideControlPanel,
  onOpenPreview,
  onOpenRevisionHistory,
}: Props) => {
  const [isToolsMenuOpen, setIsToolsMenuOpen] = useState(false);

  const neutralButtonClass =
    "rounded-md border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-70 max-[1015px]:px-2 max-[1015px]:py-1.5 max-[1015px]:text-xs";
  const primaryButtonClass =
    "rounded-md bg-slate-900 px-3 py-2 text-sm font-semibold text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-70 max-[1015px]:px-2 max-[1015px]:py-1.5 max-[1015px]:text-xs";

  const runToolsAction = (action: () => void) => {
    action();
    setIsToolsMenuOpen(false);
  };

  return (
    <div className="mb-3 flex flex-wrap items-center justify-between gap-3 max-[1015px]:justify-center">
      <h2 className="text-lg font-semibold text-slate-900 max-[1015px]:w-full max-[1015px]:text-center">
        Slides
      </h2>
      <div className="flex flex-wrap items-center gap-2 max-[1015px]:justify-center">
        <div className="relative hidden max-[1015px]:block">
          <button
            type="button"
            onClick={() => setIsToolsMenuOpen((prev) => !prev)}
            disabled={isSaving}
            aria-expanded={isToolsMenuOpen}
            aria-haspopup="menu"
            className={neutralButtonClass}
          >
            Tools
          </button>
          {isToolsMenuOpen && (
            <div
              role="menu"
              aria-label="Slide tools"
              className="absolute left-0 top-full z-10 mt-1 min-w-[10rem] rounded-md border border-slate-200 bg-white p-1 shadow-lg"
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => runToolsAction(onAddText)}
                className="block w-full rounded px-2 py-1.5 text-left text-sm text-slate-800 hover:bg-slate-100"
              >
                Add Text
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => runToolsAction(onAddImage)}
                className="block w-full rounded px-2 py-1.5 text-left text-sm text-slate-800 hover:bg-slate-100"
              >
                Add Image
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => runToolsAction(onAddVideo)}
                className="block w-full rounded px-2 py-1.5 text-left text-sm text-slate-800 hover:bg-slate-100"
              >
                Add Video
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => runToolsAction(onAddCode)}
                className="block w-full rounded px-2 py-1.5 text-left text-sm text-slate-800 hover:bg-slate-100"
              >
                Add Code
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => runToolsAction(onOpenSlideControlPanel)}
                className="block w-full rounded px-2 py-1.5 text-left text-sm text-slate-800 hover:bg-slate-100"
              >
                Slide Panel
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => runToolsAction(onOpenPreview)}
                className="block w-full rounded px-2 py-1.5 text-left text-sm text-slate-800 hover:bg-slate-100"
              >
                Preview
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => runToolsAction(onOpenRevisionHistory)}
                className="block w-full rounded px-2 py-1.5 text-left text-sm text-slate-800 hover:bg-slate-100"
              >
                History
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => runToolsAction(onOpenBackgroundPicker)}
                className="block w-full rounded px-2 py-1.5 text-left text-sm text-slate-800 hover:bg-slate-100"
              >
                Background
              </button>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onAddText}
          disabled={isSaving}
          aria-label="Add Text"
          className={`${neutralButtonClass} max-[1015px]:hidden`}
        >
          <span className="max-[1015px]:hidden">Add Text</span>
          <span className="hidden max-[1015px]:inline">Text</span>
        </button>
        <button
          type="button"
          onClick={onAddImage}
          disabled={isSaving}
          aria-label="Add Image"
          className={`${neutralButtonClass} max-[1015px]:hidden`}
        >
          <span className="max-[1015px]:hidden">Add Image</span>
          <span className="hidden max-[1015px]:inline">Image</span>
        </button>
        <button
          type="button"
          onClick={onAddVideo}
          disabled={isSaving}
          aria-label="Add Video"
          className={`${neutralButtonClass} max-[1015px]:hidden`}
        >
          <span className="max-[1015px]:hidden">Add Video</span>
          <span className="hidden max-[1015px]:inline">Video</span>
        </button>
        <button
          type="button"
          onClick={onAddCode}
          disabled={isSaving}
          aria-label="Add Code"
          className={`${neutralButtonClass} max-[1015px]:hidden`}
        >
          <span className="max-[1015px]:hidden">Add Code</span>
          <span className="hidden max-[1015px]:inline">Code</span>
        </button>
        <button
          type="button"
          onClick={onOpenSlideControlPanel}
          disabled={isSaving}
          aria-label="Open Slide Panel"
          className={`${neutralButtonClass} max-[1015px]:hidden`}
        >
          <span className="max-[1015px]:hidden">Slide Panel</span>
          <span className="hidden max-[1015px]:inline">Panel</span>
        </button>
        <button
          type="button"
          onClick={onOpenPreview}
          disabled={isSaving}
          className={`${neutralButtonClass} max-[1015px]:hidden`}
        >
          Preview
        </button>
        <button
          type="button"
          onClick={onOpenRevisionHistory}
          disabled={isSaving}
          className={`${neutralButtonClass} max-[1015px]:hidden`}
        >
          History
        </button>
        <button
          type="button"
          onClick={onOpenBackgroundPicker}
          disabled={isSaving}
          aria-label="Edit Background"
          className={`${neutralButtonClass} max-[1015px]:hidden`}
        >
          <span className="max-[1015px]:hidden">Background</span>
          <span className="hidden max-[1015px]:inline">BG</span>
        </button>
        <button
          type="button"
          onClick={onDeleteSlide}
          disabled={isSaving}
          aria-label={isSaving ? "Saving" : "Delete Slide"}
          className={neutralButtonClass}
        >
          <span className="max-[1015px]:hidden">
            {isSaving ? "Saving..." : "Delete Slide"}
          </span>
          <span className="hidden max-[1015px]:inline">
            {isSaving ? "Saving..." : "Delete"}
          </span>
        </button>
        <button
          type="button"
          onClick={onAddSlide}
          disabled={isSaving}
          aria-label={isSaving ? "Saving" : "Add Slide"}
          className={primaryButtonClass}
        >
          <span className="max-[1015px]:hidden">
            {isSaving ? "Saving..." : "Add Slide"}
          </span>
          <span className="hidden max-[1015px]:inline">
            {isSaving ? "Saving..." : "Add"}
          </span>
        </button>
      </div>
    </div>
  );
};

export default PresentationSlidesToolbar;
