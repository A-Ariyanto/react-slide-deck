type Props = {
  presentationName: string;
  onBack: () => void;
  onDeletePresentation: () => void;
  onEditTitle: () => void;
  onEditThumbnail: () => void;
};

/**
 * The header section of the presentation editor. It displays the presentation name and provides buttons
 * for navigating back, deleting the presentation,
 */
const PresentationHeaderSection = ({
  presentationName,
  onBack,
  onDeletePresentation,
  onEditTitle,
  onEditThumbnail,
}: Props) => {
  return (
    <>
      <div className="mb-6 flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="rounded-md border border-slate-300 px-3 py-1 text-sm font-medium text-slate-700 hover:bg-slate-100"
        >
          Back
        </button>
        <button
          type="button"
          onClick={onDeletePresentation}
          className="rounded-md border border-red-500 px-3 py-1 text-sm font-medium text-red-600 hover:bg-red-50"
        >
          Delete Presentation
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-bold">{presentationName}</h1>
        <button
          type="button"
          onClick={onEditTitle}
          className="rounded-md border border-slate-300 px-3 py-1 text-sm"
        >
          Edit Title
        </button>
        <button
          type="button"
          onClick={onEditThumbnail}
          className="rounded-md border border-slate-300 px-3 py-1 text-sm"
        >
          Edit Thumbnail
        </button>
      </div>
    </>
  );
};

export default PresentationHeaderSection;
