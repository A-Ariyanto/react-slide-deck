import { getSlideIndexFromCurrentUrl } from "../lib/navigation";
import type {
  Presentation,
  PresentationSnapshot,
  Slide,
  SlideBackground,
} from "../services/store";

const HISTORY_INTERVAL_MS = 60 * 1000;

const HISTORY_FIELDS: Array<keyof PresentationSnapshot> = [
  "name",
  "description",
  "thumbnail",
  "defaultBackground",
  "slides",
];

const hasHistoryRelevantPatch = (patch: Partial<Presentation>): boolean => {
  return HISTORY_FIELDS.some((field) => Object.hasOwn(patch, field));
};

export const withRevisionHistory = (
  current: Presentation,
  patch: Partial<Presentation>,
  nowMs = Date.now(),
): Presentation => {
  const next = { ...current, ...patch };
  if (!hasHistoryRelevantPatch(patch)) {
    return next;
  }

  const history = current.revisionHistory ?? [];
  const last = history[history.length - 1];
  if (last && nowMs - last.savedAt < HISTORY_INTERVAL_MS) {
    return next;
  }

  const snapshot: PresentationSnapshot = {
    name: next.name,
    description: next.description,
    thumbnail: next.thumbnail,
    defaultBackground: next.defaultBackground,
    slides: next.slides,
  };

  return {
    ...next,
    revisionHistory: [...history, { savedAt: nowMs, snapshot }],
  };
};

export const toSafePresentations = (presentations: unknown): Presentation[] => {
  return Array.isArray(presentations) ? (presentations as Presentation[]) : [];
};

export const toErrorMessage = (error: unknown, fallback: string): string => {
  return error instanceof Error ? error.message : fallback;
};

export const getSlidesForPresentation = (presentation?: Presentation): Slide[] => {
  if (!presentation?.slides?.length) {
    return [{ id: "default-slide" }];
  }
  return presentation.slides;
};

export const getInitialSlideIndexFromUrl = (): number => {
  const slideIndex = getSlideIndexFromCurrentUrl();
  if (slideIndex === null) {
    return 0;
  }
  return Math.max(0, slideIndex);
};

export const clampSlideIndex = (
  currentIndex: number,
  totalSlides: number,
): number => {
  return Math.min(currentIndex, Math.max(0, totalSlides - 1));
};

export const getBackgroundType = (
  background: SlideBackground | undefined,
): "solid" | "gradient" | "image" => {
  if (background?.type === "image") return "image";
  if (background?.type === "gradient") return "gradient";
  return "solid";
};

export const getPrimaryColor = (
  background: SlideBackground | undefined,
  fallback: string,
): string => {
  if (!background) return fallback;
  if (background.type === "solid") return background.color;
  if (background.type === "gradient") return background.from;
  return fallback;
};

export const getSecondaryColor = (
  background: SlideBackground | undefined,
  fallback: string,
): string => {
  if (background?.type === "gradient") {
    return background.to;
  }
  return fallback;
};

export const getBackgroundImageUrl = (
  background: SlideBackground | undefined,
): string => {
  return background?.type === "image" ? background.src : "";
};

export const isValidHexColor = (value: string): boolean => {
  return /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(value);
};

export const updateCurrentSlide = (
  slides: Slide[],
  currentSlideIndex: number,
  transform: (_slide: Slide) => Slide,
): Slide[] => {
  return slides.map((slide, index) =>
    index === currentSlideIndex ? transform(slide) : slide,
  );
};
