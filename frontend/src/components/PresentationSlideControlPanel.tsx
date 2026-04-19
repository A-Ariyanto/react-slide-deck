import { useState, type CSSProperties } from "react";
import { type Slide, type SlideBackground } from "../services/store";

type Props = {
  isOpen: boolean;
  slides: Slide[];
  presentationDefaultBackground?: SlideBackground;
  currentSlideIndex: number;
  onSelectSlide: (_index: number) => void;
  onReorderSlides: (_fromIndex: number, _toIndex: number) => void;
  onClose: () => void;
};

/**
 * Helper function to convert a SlideBackground object into a CSS style object for rendering the slide
 * thumbnail backgrounds. It handles
 */
const getBackgroundStyle = (
  background: SlideBackground | undefined,
): CSSProperties => {
  const effectiveBackground = background ?? {
    type: "solid" as const,
    color: "#ffffff",
  };

  if (effectiveBackground.type === "solid") {
    return { backgroundColor: effectiveBackground.color };
  }

  if (effectiveBackground.type === "gradient") {
    return {
      backgroundImage: `linear-gradient(135deg, ${effectiveBackground.from}, ${effectiveBackground.to})`,
    };
  }

  return {
    backgroundImage: `url(${effectiveBackground.src})`,
    backgroundSize: "cover",
    backgroundPosition: "center",
  };
};

/**
 * A control panel for managing presentation slides. It displays thumbnails of all slides in a grid
 * layout, allowing users to select a slide to edit or reorder slides via drag-and-drop. The currently
 * active slide is highlighted, and the background of each thumbnail reflects the slide's background settings.
 * The panel is accessible and prevents interaction with the background content while open.
 */
const PresentationSlideControlPanel = ({
  isOpen,
  slides,
  presentationDefaultBackground,
  currentSlideIndex,
  onSelectSlide,
  onReorderSlides,
  onClose,
}: Props) => {
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dropTargetIndex, setDropTargetIndex] = useState<number | null>(null);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="slide-control-panel-heading"
        className="mx-auto flex h-full w-full max-w-6xl flex-col rounded-xl bg-white p-4 shadow-lg"
      >
        <div className="mb-3 flex items-center justify-between">
          <h2
            id="slide-control-panel-heading"
            className="text-lg font-semibold text-slate-900"
          >
            Slide Control Panel
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Close
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-auto rounded-md border border-slate-200 p-3">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {slides.map((slide, index) => {
              const isActive = index === currentSlideIndex;
              const isDropTarget = dropTargetIndex === index;
              const backgroundStyle = getBackgroundStyle(
                slide.background ?? presentationDefaultBackground,
              );
              const elements = (slide.elements ?? [])
                .slice()
                .sort((a, b) => a.layer - b.layer);

              return (
                <button
                  key={slide.id}
                  type="button"
                  draggable
                  onClick={() => {
                    onSelectSlide(index);
                    onClose();
                  }}
                  onDragStart={(event) => {
                    event.dataTransfer.effectAllowed = "move";
                    event.dataTransfer.setData("text/plain", String(index));
                    setDraggedIndex(index);
                  }}
                  onDragOver={(event) => {
                    event.preventDefault();
                    event.dataTransfer.dropEffect = "move";
                    setDropTargetIndex(index);
                  }}
                  onDragLeave={() => {
                    if (dropTargetIndex === index) {
                      setDropTargetIndex(null);
                    }
                  }}
                  onDrop={(event) => {
                    event.preventDefault();
                    const source =
                      draggedIndex ??
                      Number(event.dataTransfer.getData("text/plain"));

                    if (
                      Number.isInteger(source) &&
                      source >= 0 &&
                      source !== index
                    ) {
                      onReorderSlides(source, index);
                    }

                    setDraggedIndex(null);
                    setDropTargetIndex(null);
                  }}
                  onDragEnd={() => {
                    setDraggedIndex(null);
                    setDropTargetIndex(null);
                  }}
                  className={[
                    "relative aspect-video w-full overflow-hidden rounded-md border text-left",
                    isActive
                      ? "border-slate-900"
                      : "border-slate-300 bg-white hover:bg-slate-100",
                    isDropTarget ? "ring-2 ring-sky-500 ring-offset-1" : "",
                  ].join(" ")}
                >
                  <div className="absolute inset-0" style={backgroundStyle}>
                    {elements.map((element) => (
                      <div
                        key={element.id}
                        className="absolute overflow-hidden border border-slate-300/70 bg-white/90"
                        style={{
                          left: `${element.x}%`,
                          top: `${element.y}%`,
                          width: `${element.width}%`,
                          height: `${element.height}%`,
                        }}
                      >
                        {element.type === "image" && (
                          <img
                            src={element.src}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                        )}
                        {element.type === "video" && (
                          <div className="flex h-full w-full items-center justify-center bg-slate-800 text-[8px] font-bold text-white">
                            VIDEO
                          </div>
                        )}
                        {element.type === "text" && (
                          <div
                            className="line-clamp-2 h-full w-full p-[2px] text-[8px] leading-[1.1]"
                            style={{ color: element.color }}
                          >
                            {element.text}
                          </div>
                        )}
                        {element.type === "code" && (
                          <pre className="h-full w-full overflow-hidden p-[2px] text-[7px] leading-[1.1] text-slate-800">
                            {element.code}
                          </pre>
                        )}
                      </div>
                    ))}
                  </div>

                  <span
                    className={[
                      "absolute bottom-1 left-1 rounded px-1.5 py-0.5 text-[10px] font-semibold",
                      isActive
                        ? "bg-slate-900 text-white"
                        : "bg-white/90 text-slate-800",
                    ].join(" ")}
                  >
                    Slide {index + 1}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PresentationSlideControlPanel;
