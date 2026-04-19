import { useState } from "react";
import { type Slide, type SlideBackground } from "../services/store";
import PresentationSlideControlPanel from "./PresentationSlideControlPanel";
import PresentationSlideTabs from "./PresentationSlideTabs";
import PresentationSlidesToolbar from "./PresentationSlidesToolbar";
import PresentationSlidesViewport from "./PresentationSlidesViewport";

export type SlideElementEditHandlers = {
  text: (_elementId: string) => void;
  image: (_elementId: string) => void;
  video: (_elementId: string) => void;
  code: (_elementId: string) => void;
};

type Props = {
  slides: Slide[];
  presentationDefaultBackground?: SlideBackground;
  currentSlideIndex: number;
  isSaving: boolean;
  onAddText: () => void;
  onAddImage: () => void;
  onAddVideo: () => void;
  onAddCode: () => void;
  onOpenBackgroundPicker: () => void;
  onOpenPreview: () => void;
  onOpenRevisionHistory: () => void;
  onEditElement: SlideElementEditHandlers;
  onDeleteElement: (_elementId: string) => void;
  onMoveElement: (_elementId: string, _x: number, _y: number) => void;
  onResizeElement: (
    _elementId: string,
    _x: number,
    _y: number,
    _width: number,
    _height: number,
  ) => void;
  onAddSlide: () => void;
  onDeleteSlide: () => void;
  onReorderSlides: (_fromIndex: number, _toIndex: number) => void;
  onPreviousSlide: () => void;
  onNextSlide: () => void;
  onSelectSlide: (_index: number) => void;
};

/**
 * The main section of the presentation editor that manages the display and editing of slides.
 * It includes a toolbar for adding elements and managing slides, a viewport for editing the current slide,
 * and tabs for navigating between slides. The component also handles opening the slide control panel for
 * reordering slides and provides callbacks for all user interactions related to slide editing.
 */
const PresentationSlidesSection = ({
  slides,
  presentationDefaultBackground,
  currentSlideIndex,
  isSaving,
  onAddText,
  onAddImage,
  onAddVideo,
  onAddCode,
  onOpenBackgroundPicker,
  onOpenPreview,
  onOpenRevisionHistory,
  onEditElement,
  onDeleteElement,
  onMoveElement,
  onResizeElement,
  onAddSlide,
  onDeleteSlide,
  onReorderSlides,
  onPreviousSlide,
  onNextSlide,
  onSelectSlide,
}: Props) => {
  const [isSlideControlPanelOpen, setIsSlideControlPanelOpen] = useState(false);
  const hasMultipleSlides = slides.length >= 2;

  return (
    <section className="mt-8">
      <PresentationSlidesToolbar
        isSaving={isSaving}
        onAddText={onAddText}
        onAddImage={onAddImage}
        onAddVideo={onAddVideo}
        onAddCode={onAddCode}
        onOpenBackgroundPicker={onOpenBackgroundPicker}
        onOpenSlideControlPanel={() => setIsSlideControlPanelOpen(true)}
        onOpenPreview={onOpenPreview}
        onOpenRevisionHistory={onOpenRevisionHistory}
        onDeleteSlide={onDeleteSlide}
        onAddSlide={onAddSlide}
      />

      <PresentationSlidesViewport
        key={slides[currentSlideIndex].id}
        currentSlide={slides[currentSlideIndex]}
        presentationDefaultBackground={presentationDefaultBackground}
        totalSlides={slides.length}
        currentSlideIndex={currentSlideIndex}
        hasMultipleSlides={hasMultipleSlides}
        onEditText={onEditElement.text}
        onEditImage={onEditElement.image}
        onEditVideo={onEditElement.video}
        onEditCode={onEditElement.code}
        onDeleteElement={onDeleteElement}
        onMoveElement={onMoveElement}
        onResizeElement={onResizeElement}
        onPreviousSlide={onPreviousSlide}
        onNextSlide={onNextSlide}
      />

      {hasMultipleSlides && (
        <PresentationSlideTabs
          slides={slides}
          currentSlideIndex={currentSlideIndex}
          onSelectSlide={onSelectSlide}
        />
      )}

      <PresentationSlideControlPanel
        isOpen={isSlideControlPanelOpen}
        slides={slides}
        presentationDefaultBackground={presentationDefaultBackground}
        currentSlideIndex={currentSlideIndex}
        onSelectSlide={onSelectSlide}
        onReorderSlides={onReorderSlides}
        onClose={() => setIsSlideControlPanelOpen(false)}
      />
    </section>
  );
};

export default PresentationSlidesSection;
