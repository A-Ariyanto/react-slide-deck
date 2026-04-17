import { useEffect, useMemo, useRef, useState } from "react";
import PresentationSlidesViewport from "../components/PresentationSlidesViewport";
import { ROUTES } from "../constants/routes";
import { useError } from "../contexts/ErrorContext";
import { getAuthToken } from "../lib/authToken";
import {
  getSlideIndexFromCurrentUrl,
  navigateTo,
  setSlideIndexInCurrentUrl,
} from "../lib/navigation";
import { getStore, type Presentation, type Slide } from "../services/store";

type Props = { presentationId: string };

type PreviewData = {
  isLoading: boolean;
  presentation?: Presentation;
  slides: Slide[];
};

/**
 * No-op callback used for disabled edit actions in preview mode.
 */
const noop = () => undefined;

/**
 * Normalizes store presentation payload into a safe array.
 */
const toSafePresentations = (presentations: unknown): Presentation[] => {
  return Array.isArray(presentations) ? (presentations as Presentation[]) : [];
};

/**
 * Converts unknown error values into user-facing messages.
 */
const toErrorMessage = (error: unknown, fallback: string): string => {
  return error instanceof Error ? error.message : fallback;
};

/**
 * Returns slides for preview, or a single placeholder slide if empty.
 */
const getPreviewSlides = (presentation?: Presentation): Slide[] => {
  if (!presentation?.slides?.length) {
    return [{ id: "default-slide" }];
  }
  return presentation.slides;
};

/**
 * Loads preview data for a presentation and derives current presentation slides.
 */
const usePresentationPreviewData = (
  presentationId: string,
  showError: (_message: string) => void,
): PreviewData => {
  const [presentations, setPresentations] = useState<Presentation[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = getAuthToken();
    if (!token) {
      navigateTo(ROUTES.login);
      return;
    }

    let isMounted = true;

    getStore(token)
      .then((store) => {
        if (!isMounted) return;
        setPresentations(toSafePresentations(store.presentations));
      })
      .catch((error: unknown) => {
        if (!isMounted) return;
        showError(
          toErrorMessage(error, "Failed to load presentation preview."),
        );
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [showError]);

  /**
   * Finds the presentation matching the given ID from the loaded presentations. Memoized for performance optimization.
   */
  const presentation = useMemo(
    () => presentations.find((item) => item.id === presentationId),
    [presentations, presentationId],
  );

  const slides = useMemo(() => getPreviewSlides(presentation), [presentation]);

  return { isLoading, presentation, slides };
};

/**
 * Displays slideshow preview mode for a single presentation.
 */
const PresentationPreviewPage = ({ presentationId }: Props) => {
  const { showError } = useError();
  const { isLoading, presentation, slides } = usePresentationPreviewData(
    presentationId,
    showError,
  );
  const previewFrameRef = useRef<HTMLDivElement | null>(null);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(() => {
    const slideIndexFromUrl = getSlideIndexFromCurrentUrl();
    if (slideIndexFromUrl === null) {
      return 0;
    }
    return Math.max(0, slideIndexFromUrl);
  });
  const activeSlideIndex = Math.min(currentSlideIndex, slides.length - 1);

  /**
   * Moves to the previous slide without going below index 0.
   */
  const handlePreviousSlide = () => {
    setCurrentSlideIndex((prev) => Math.max(0, prev - 1));
  };

  /**
   * Moves to the next slide without exceeding the last slide index.
   */
  const handleNextSlide = () => {
    setCurrentSlideIndex((prev) => Math.min(slides.length - 1, prev + 1));
  };

  useEffect(() => {
    setSlideIndexInCurrentUrl(activeSlideIndex);
  }, [activeSlideIndex]);

  useEffect(() => {
    previewFrameRef.current?.animate(
      [
        { opacity: 0.4, transform: "translateX(10px)" },
        { opacity: 1, transform: "translateX(0)" },
      ],
      {
        duration: 220,
        easing: "ease-out",
      },
    );
  }, [activeSlideIndex]);

  const hasMultipleSlides = slides.length >= 2;

  if (isLoading) return <main className="p-6">Loading preview...</main>;

  if (!presentation) {
    return (
      <main className="min-h-screen bg-slate-900 p-6 text-white">
        Presentation not found.
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-900 p-4">
      <div ref={previewFrameRef}>
        <PresentationSlidesViewport
          currentSlide={slides[activeSlideIndex]}
          presentationDefaultBackground={presentation.defaultBackground}
          totalSlides={slides.length}
          currentSlideIndex={activeSlideIndex}
          hasMultipleSlides={hasMultipleSlides}
          isPreviewMode
          onEditText={noop}
          onEditImage={noop}
          onEditVideo={noop}
          onEditCode={noop}
          onDeleteElement={noop}
          onMoveElement={noop}
          onResizeElement={noop}
          onPreviousSlide={handlePreviousSlide}
          onNextSlide={handleNextSlide}
        />
      </div>
    </main>
  );
};

export default PresentationPreviewPage;
