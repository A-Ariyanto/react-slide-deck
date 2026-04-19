import { type Slide } from "../services/store";

type Props = {
  slides: Slide[];
  currentSlideIndex: number;
  onSelectSlide: (_index: number) => void;
};

/**
 * A component that renders a horizontal list of tabs representing each slide in the presentation.
 */
const PresentationSlideTabs = ({
  slides,
  currentSlideIndex,
  onSelectSlide,
}: Props) => {
  return (
    <div
      className="mt-3 flex gap-2 overflow-x-auto pb-1"
      role="tablist"
      aria-label="Slide previews"
    >
      {slides.map((slide, index) => {
        const isActive = index === currentSlideIndex;

        return (
          <button
            key={slide.id}
            type="button"
            onClick={() => onSelectSlide(index)}
            aria-label={`Go to slide ${index + 1}`}
            role="tab"
            aria-selected={isActive}
            aria-current={isActive ? "true" : undefined}
            className={[
              "h-16 w-28 shrink-0 rounded-md border text-left text-xs font-medium",
              isActive
                ? "border-slate-900 bg-slate-900 text-white"
                : "border-slate-300 bg-white text-slate-700 hover:bg-slate-100",
            ].join(" ")}
          >
            <span className="block px-2 py-1">Slide {index + 1}</span>
          </button>
        );
      })}
    </div>
  );
};

export default PresentationSlideTabs;
