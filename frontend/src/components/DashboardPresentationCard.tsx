import { type Presentation } from "../services/store";

type Props = {
  presentation: Presentation;
  onOpen: (_presentationId: string) => void;
};

/**
 * Renders a card component for a presentation in the dashboard. Displays the presentation's thumbnail, name,
 * description, and slide count. Clicking the card triggers the `onOpen` callback with the presentation ID.
 */
const DashboardPresentationCard = ({ presentation, onOpen }: Props) => {
  const slideCount = Array.isArray(presentation.slides)
    ? presentation.slides.length
    : 1;

  return (
    <li className="list-none">
      <button
        type="button"
        onClick={() => onOpen(presentation.id)}
        className="aspect-[2/1] min-w-[100px] w-full rounded-xl border border-slate-200 p-3 text-left hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-300"
        aria-label={`Open presentation ${presentation.name}`}
      >
        <div className="flex h-full gap-3">
          {presentation.thumbnail ? (
            <img
              src={presentation.thumbnail}
              alt={`${presentation.name} thumbnail`}
              className="aspect-square h-full rounded-md object-cover"
            />
          ) : (
            <div
              className="aspect-square h-full rounded-md bg-slate-300"
              aria-hidden="true"
            />
          )}

          <div className="min-w-0 flex-1">
            <h2 className="truncate font-semibold text-slate-900">
              {presentation.name}
            </h2>
            {presentation.description.trim() && (
              <p className="mt-1 line-clamp-2 text-sm text-slate-600">
                {presentation.description}
              </p>
            )}
            <p className="mt-2 text-xs text-slate-500">
              {slideCount} {slideCount === 1 ? "slide" : "slides"}
            </p>
          </div>
        </div>
      </button>
    </li>
  );
};

export default DashboardPresentationCard;
