import { getSlideIndexFromCurrentUrl } from "../lib/navigation";
import type {
  Presentation,
  PresentationSnapshot,
  Slide,
  SlideBackground,
} from "../services/store";

const HISTORY_INTERVAL_MS = 60 * 1000;

/**
 * Fields of the presentation that are relevant for revision history.
 * Only changes to these fields will trigger a new snapshot in the revision history.
 */
const HISTORY_FIELDS: Array<keyof PresentationSnapshot> = [
  "name",
  "description",
  "thumbnail",
  "defaultBackground",
  "slides",
];

/**
 * Checks if the given patch contains any fields that are relevant for revision history.
 * If none of the relevant fields are present in the patch, then we can skip creating a new snapshot.
 */
const hasHistoryRelevantPatch = (patch: Partial<Presentation>): boolean => {
  return HISTORY_FIELDS.some((field) => Object.hasOwn(patch, field));
};

/**
 * Returns a new presentation object with the given patch applied, and if the patch contains any fields
 * relevant for revision history, also adds a new snapshot to the revision history if enough time has passed since the last snapshot.
 * This allows us to keep track of changes to the presentation over time, without creating too many snapshots for minor edits.
 */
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

/**
 * Utility function to safely convert an unknown value to an array of presentations.
 */
export const toSafePresentations = (presentations: unknown): Presentation[] => {
  return Array.isArray(presentations) ? (presentations as Presentation[]) : [];
};

/**
 * Utility function to convert an unknown error to a string message, with a fallback if the error is not an instance of Error.
 */
export const toErrorMessage = (error: unknown, fallback: string): string => {
  return error instanceof Error ? error.message : fallback;
};

/**
 * Utility function to get the slides for a presentation, with a fallback to a default slide if the presentation has no slides.
 */
export const getSlidesForPresentation = (presentation?: Presentation): Slide[] => {
  if (!presentation?.slides?.length) {
    return [{ id: "default-slide" }];
  }
  return presentation.slides;
};

/**
 * Utility function to get the initial slide index from the URL, with a fallback to 0 if the URL does not contain a valid slide index.
 */
export const getInitialSlideIndexFromUrl = (): number => {
  const slideIndex = getSlideIndexFromCurrentUrl();
  if (slideIndex === null) {
    return 0;
  }
  return Math.max(0, slideIndex);
};

/**
 * Utility function to clamp the slide index to a valid range based on the total number of slides, to prevent out-of-bounds errors when navigating between slides.
 */
export const clampSlideIndex = (
  currentIndex: number,
  totalSlides: number,
): number => {
  return Math.min(currentIndex, Math.max(0, totalSlides - 1));
};

/**
 * Utility function to determine the type of background for a slide, based on the properties of the
 * background object. This is used to conditionally render the appropriate background editor UI for each slide.
 */
export const getBackgroundType = (
  background: SlideBackground | undefined,
): "solid" | "gradient" | "image" => {
  if (background?.type === "image") return "image";
  if (background?.type === "gradient") return "gradient";
  return "solid";
};

/**
 * Utility functions to extract the primary color, secondary color, and image URL from a slide
 * background object, with fallbacks to default values if the background is not defined or does not
 * contain the relevant properties. These are used to populate the background editor UI with the current values for each slide, and to update the presentation state when the user makes changes to the background settings.
 */
export const getPrimaryColor = (
  background: SlideBackground | undefined,
  fallback: string,
): string => {
  if (!background) return fallback;
  if (background.type === "solid") return background.color;
  if (background.type === "gradient") return background.from;
  return fallback;
};

/**
 * Utility function to get the secondary color from a slide background object, with a fallback to a
 * default value if the background is not defined or does not contain a secondary color. This is used to
 * populate the background editor UI with the current secondary color for each slide, and to update the
 * presentation state when the user makes changes to the background settings.
 */
export const getSecondaryColor = (
  background: SlideBackground | undefined,
  fallback: string,
): string => {
  if (background?.type === "gradient") {
    return background.to;
  }
  return fallback;
};

/**
 * Utility function to get the image URL from a slide background object, with a fallback to an empty
 * string if the background is not defined or does not contain an image URL. This is used to populate
 * the background editor UI with the current image URL for each slide, and to update the presentation
 * state when the user makes changes to the background settings.
 */
export const getBackgroundImageUrl = (
  background: SlideBackground | undefined,
): string => {
  return background?.type === "image" ? background.src : "";
};

/**
 * Utility function to validate if a given string is a valid hex color code, which is used to ensure
 * that users enter valid color values when customizing the background colors for their slides.
 * This function checks if the string matches the pattern for 3-digit or 6-digit hex color codes,
 * with an optional leading '#' character.
 */
export const isValidHexColor = (value: string): boolean => {
  return /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(value);
};

/**
 * Utility function to update the current slide in the presentation's slides array, by applying a
 * given transformation function to the slide at the specified index. This is used to create a
 * new array of slides with the updated slide, while keeping the other slides unchanged, which
 * allows us to maintain immutability when updating the presentation state in response to user
 * actions in the slide editor UI.
 */
export const updateCurrentSlide = (
  slides: Slide[],
  currentSlideIndex: number,
  transform: (_slide: Slide) => Slide,
): Slide[] => {
  return slides.map((slide, index) =>
    index === currentSlideIndex ? transform(slide) : slide,
  );
};
