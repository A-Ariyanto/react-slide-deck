import { useEffect, useMemo, useRef, useState } from "react";
import { buildPresentationPreviewRoute, ROUTES } from "../constants/routes";
import { useError } from "../contexts/ErrorContext";
import { getAuthToken } from "../lib/authToken";
import { navigateTo, setSlideIndexInCurrentUrl } from "../lib/navigation";
import PresentationDeleteModal from "../components/PresentationDeleteModal";
import PresentationAddImageModal from "../components/PresentationAddImageModal";
import PresentationAddCodeModal from "../components/PresentationAddCodeModal";
import PresentationAddTextModal from "../components/PresentationAddTextModal";
import PresentationAddVideoModal from "../components/PresentationAddVideoModal";
import PresentationBackgroundModal from "../components/PresentationBackgroundModal";
import PresentationHeaderSection from "../components/PresentationHeaderSection";
import PresentationSlidesSection from "../components/PresentationSlidesSection";
import PresentationThumbnailSection from "../components/PresentationThumbnailSection";
import PresentationTitleModal from "../components/PresentationTitleModal";
import PresentationRevisionHistoryModal from "../components/PresentationRevisionHistoryModal";
import {
  getStore,
  putStore,
  type Presentation,
  type Slide,
} from "../services/store";
import {
  clampSlideIndex,
  getInitialSlideIndexFromUrl,
  getSlidesForPresentation,
  toErrorMessage,
  toSafePresentations,
  getBackgroundImageUrl,
  getBackgroundType,
  getPrimaryColor,
  getSecondaryColor,
  isValidHexColor,
  updateCurrentSlide,
  withRevisionHistory,
} from "./presentationEditHelpers";

type Props = { presentationId: string };

const PresentationEditPage = ({ presentationId }: Props) => {
  const [presentations, setPresentations] = useState<Presentation[]>([]);
  const presentationsRef = useRef<Presentation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isTitleModalOpen, setIsTitleModalOpen] = useState(false);
  const [isThumbnailModalOpen, setIsThumbnailModalOpen] = useState(false);
  const [draftTitle, setDraftTitle] = useState("");
  const [draftThumbnail, setDraftThumbnail] = useState("");
  const [currentSlideIndex, setCurrentSlideIndex] = useState(
    getInitialSlideIndexFromUrl,
  );
  const [isSavingMeta, setIsSavingMeta] = useState(false);
  const [isBackgroundModalOpen, setIsBackgroundModalOpen] = useState(false);
  const [isRevisionHistoryOpen, setIsRevisionHistoryOpen] = useState(false);
  const [draftSlideBackgroundType, setDraftSlideBackgroundType] = useState<
    "solid" | "gradient" | "image"
  >("solid");
  const [
    draftSlideBackgroundPrimaryColor,
    setDraftSlideBackgroundPrimaryColor,
  ] = useState("#ffffff");
  const [
    draftSlideBackgroundSecondaryColor,
    setDraftSlideBackgroundSecondaryColor,
  ] = useState("#dbeafe");
  const [draftSlideBackgroundImageUrl, setDraftSlideBackgroundImageUrl] =
    useState("");
  const [draftDefaultBackgroundType, setDraftDefaultBackgroundType] = useState<
    "solid" | "gradient" | "image"
  >("solid");
  const [
    draftDefaultBackgroundPrimaryColor,
    setDraftDefaultBackgroundPrimaryColor,
  ] = useState("#ffffff");
  const [
    draftDefaultBackgroundSecondaryColor,
    setDraftDefaultBackgroundSecondaryColor,
  ] = useState("#dbeafe");
  const [draftDefaultBackgroundImageUrl, setDraftDefaultBackgroundImageUrl] =
    useState("");
  const [isAddTextModalOpen, setIsAddTextModalOpen] = useState(false);
  const [draftTextWidth, setDraftTextWidth] = useState("40");
  const [draftTextHeight, setDraftTextHeight] = useState("20");
  const [draftTextContent, setDraftTextContent] = useState("");
  const [draftTextFontSizeEm, setDraftTextFontSizeEm] = useState("1");
  const [draftTextColor, setDraftTextColor] = useState("#111111");
  const [draftTextFontFamily, setDraftTextFontFamily] =
    useState("Arial, sans-serif");
  const [editingTextElementId, setEditingTextElementId] = useState<
    string | null
  >(null);
  const [isAddImageModalOpen, setIsAddImageModalOpen] = useState(false);
  const [draftImageWidth, setDraftImageWidth] = useState("40");
  const [draftImageHeight, setDraftImageHeight] = useState("30");
  const [draftImageUrl, setDraftImageUrl] = useState("");
  const [draftImageBase64, setDraftImageBase64] = useState("");
  const [draftImageAlt, setDraftImageAlt] = useState("");
  const [editingImageElementId, setEditingImageElementId] = useState<
    string | null
  >(null);
  const [isAddVideoModalOpen, setIsAddVideoModalOpen] = useState(false);
  const [draftVideoWidth, setDraftVideoWidth] = useState("70");
  const [draftVideoHeight, setDraftVideoHeight] = useState("40");
  const [draftVideoUrl, setDraftVideoUrl] = useState("");
  const [draftVideoAutoPlay, setDraftVideoAutoPlay] = useState(false);
  const [editingVideoElementId, setEditingVideoElementId] = useState<
    string | null
  >(null);
  const [isAddCodeModalOpen, setIsAddCodeModalOpen] = useState(false);
  const [draftCodeWidth, setDraftCodeWidth] = useState("60");
  const [draftCodeHeight, setDraftCodeHeight] = useState("40");
  const [draftCodeContent, setDraftCodeContent] = useState("");
  const [draftCodeFontSizeEm, setDraftCodeFontSizeEm] = useState("1");
  const [editingCodeElementId, setEditingCodeElementId] = useState<
    string | null
  >(null);
  const { showError } = useError();

  const presentation = useMemo(
    () => presentations.find((p) => p.id === presentationId),
    [presentations, presentationId],
  );

  useEffect(() => {
    presentationsRef.current = presentations;
  }, [presentations]);

  useEffect(() => {
    const token = getAuthToken();
    if (!token) {
      navigateTo(ROUTES.login);
      return;
    }

    getStore(token)
      .then((store) =>
        setPresentations(toSafePresentations(store.presentations)),
      )
      .catch((error: unknown) =>
        showError(toErrorMessage(error, "Failed to load presentation.")),
      )
      .finally(() => setIsLoading(false));
  }, [showError]);

  useEffect(() => {
    if (presentation) {
      setDraftThumbnail(presentation.thumbnail ?? "");
    }
  }, [presentation]);

  const slides = useMemo<Slide[]>(
    () => getSlidesForPresentation(presentation),
    [presentation],
  );

  useEffect(() => {
    const nextIndex = clampSlideIndex(currentSlideIndex, slides.length);
    if (nextIndex !== currentSlideIndex) {
      setCurrentSlideIndex(nextIndex);
    }
  }, [currentSlideIndex, slides.length]);

  useEffect(() => {
    setSlideIndexInCurrentUrl(currentSlideIndex);
  }, [currentSlideIndex]);

  const openTitleModal = () => {
    if (!presentation) {
      return;
    }

    setDraftTitle(presentation.name);
    setIsTitleModalOpen(true);
  };

  const openThumbnailModal = () => {
    if (!presentation) {
      return;
    }

    setDraftThumbnail(presentation.thumbnail ?? "");
    setIsThumbnailModalOpen(true);
  };

  const handleDeletePresentation = async () => {
    const token = getAuthToken();
    if (!token) {
      navigateTo(ROUTES.login);
      return;
    }

    setIsDeleting(true);
    try {
      const nextPresentations = presentations.filter(
        (p) => p.id !== presentationId,
      );
      await putStore(token, { presentations: nextPresentations });
      navigateTo(ROUTES.dashboard);
    } catch (error: unknown) {
      showError(
        error instanceof Error
          ? error.message
          : "Failed to delete presentation.",
      );
    } finally {
      setIsDeleting(false);
      setIsDeleteOpen(false);
    }
  };

  const persistPresentationUpdate = async (patch: Partial<Presentation>) => {
    const token = getAuthToken();
    if (!token) {
      navigateTo(ROUTES.login);
      return;
    }

    setIsSavingMeta(true);
    try {
      const nextPresentations = presentationsRef.current.map((p) =>
        p.id === presentationId ? withRevisionHistory(p, patch) : p,
      );

      await putStore(token, { presentations: nextPresentations });
      setPresentations(nextPresentations);
      presentationsRef.current = nextPresentations;
    } catch (error: unknown) {
      showError(
        error instanceof Error
          ? error.message
          : "Failed to update presentation.",
      );
    } finally {
      setIsSavingMeta(false);
    }
  };

  const handleSaveTitle = async () => {
    const nextTitle = draftTitle.trim();
    if (!nextTitle) {
      showError("Title cannot be empty.");
      return;
    }

    await persistPresentationUpdate({ name: nextTitle });
    setIsTitleModalOpen(false);
  };

  const handleSaveThumbnail = async () => {
    await persistPresentationUpdate({ thumbnail: draftThumbnail.trim() });
  };

  const handleClearThumbnail = async () => {
    setDraftThumbnail("");
    await persistPresentationUpdate({ thumbnail: "" });
  };

  const handleAddSlide = async () => {
    if (!presentation) {
      return;
    }

    const nextSlides = [...slides, { id: crypto.randomUUID() }];
    await persistPresentationUpdate({ slides: nextSlides });
    setCurrentSlideIndex(nextSlides.length - 1);
  };

  const currentSlide = slides[currentSlideIndex];

  const resetTextDrafts = () => {
    setDraftTextWidth("40");
    setDraftTextHeight("20");
    setDraftTextContent("");
    setDraftTextFontSizeEm("1");
    setDraftTextColor("#111111");
    setDraftTextFontFamily("Arial, sans-serif");
    setEditingTextElementId(null);
  };

  const openAddTextModal = () => {
    resetTextDrafts();
    setIsAddTextModalOpen(true);
  };

  const resetImageDrafts = () => {
    setDraftImageWidth("40");
    setDraftImageHeight("30");
    setDraftImageUrl("");
    setDraftImageBase64("");
    setDraftImageAlt("");
    setEditingImageElementId(null);
  };

  const openAddImageModal = () => {
    resetImageDrafts();
    setIsAddImageModalOpen(true);
  };

  const resetVideoDrafts = () => {
    setDraftVideoWidth("70");
    setDraftVideoHeight("40");
    setDraftVideoUrl("");
    setDraftVideoAutoPlay(false);
    setEditingVideoElementId(null);
  };

  const openAddVideoModal = () => {
    resetVideoDrafts();
    setIsAddVideoModalOpen(true);
  };

  const resetCodeDrafts = () => {
    setDraftCodeWidth("60");
    setDraftCodeHeight("40");
    setDraftCodeContent("");
    setDraftCodeFontSizeEm("1");
    setEditingCodeElementId(null);
  };

  const openAddCodeModal = () => {
    resetCodeDrafts();
    setIsAddCodeModalOpen(true);
  };

  const openBackgroundModal = () => {
    const defaultBackground = presentation?.defaultBackground;
    const slideBackground = currentSlide.background;
    const defaultPrimary = getPrimaryColor(defaultBackground, "#ffffff");

    setDraftDefaultBackgroundType(getBackgroundType(defaultBackground));
    setDraftDefaultBackgroundPrimaryColor(defaultPrimary);
    setDraftDefaultBackgroundSecondaryColor(
      getSecondaryColor(defaultBackground, "#dbeafe"),
    );
    setDraftSlideBackgroundType(getBackgroundType(slideBackground));
    setDraftSlideBackgroundPrimaryColor(
      getPrimaryColor(slideBackground, defaultPrimary),
    );
    setDraftSlideBackgroundSecondaryColor(
      getSecondaryColor(slideBackground, "#dbeafe"),
    );
    setDraftDefaultBackgroundImageUrl(getBackgroundImageUrl(defaultBackground));
    setDraftSlideBackgroundImageUrl(getBackgroundImageUrl(slideBackground));
    setIsBackgroundModalOpen(true);
  };

  const handleSaveBackground = async () => {
    if (!presentation) {
      return;
    }

    const slidePrimaryColor = draftSlideBackgroundPrimaryColor.trim();
    const slideSecondaryColor = draftSlideBackgroundSecondaryColor.trim();
    const slideImageUrl = draftSlideBackgroundImageUrl.trim();
    const defaultPrimaryColor = draftDefaultBackgroundPrimaryColor.trim();
    const defaultSecondaryColor = draftDefaultBackgroundSecondaryColor.trim();
    const defaultImageUrl = draftDefaultBackgroundImageUrl.trim();

    if (
      !isValidHexColor(slidePrimaryColor) ||
      !isValidHexColor(slideSecondaryColor) ||
      !isValidHexColor(defaultPrimaryColor) ||
      !isValidHexColor(defaultSecondaryColor)
    ) {
      showError("Background colors must be valid hex codes.");
      return;
    }

    if (draftSlideBackgroundType === "image" && !slideImageUrl) {
      showError("Current slide image background URL cannot be empty.");
      return;
    }

    if (draftDefaultBackgroundType === "image" && !defaultImageUrl) {
      showError("Default slide image background URL cannot be empty.");
      return;
    }

    const slideBackground =
      draftSlideBackgroundType === "image"
        ? { type: "image" as const, src: slideImageUrl }
        : draftSlideBackgroundType === "gradient"
          ? {
              type: "gradient" as const,
              from: slidePrimaryColor,
              to: slideSecondaryColor,
            }
          : { type: "solid" as const, color: slidePrimaryColor };

    const defaultBackground =
      draftDefaultBackgroundType === "image"
        ? { type: "image" as const, src: defaultImageUrl }
        : draftDefaultBackgroundType === "gradient"
          ? {
              type: "gradient" as const,
              from: defaultPrimaryColor,
              to: defaultSecondaryColor,
            }
          : { type: "solid" as const, color: defaultPrimaryColor };

    const nextSlides = updateCurrentSlide(
      slides,
      currentSlideIndex,
      (slide) => ({
        ...slide,
        background: slideBackground,
      }),
    );

    await persistPresentationUpdate({
      slides: nextSlides,
      defaultBackground,
    });
    setIsBackgroundModalOpen(false);
  };

  const openEditCodeModal = (elementId: string) => {
    const target = currentSlide.elements?.find(
      (element): element is Extract<typeof element, { type: "code" }> =>
        element.type === "code" && element.id === elementId,
    );
    if (!target) {
      showError("Code element not found.");
      return;
    }

    setEditingCodeElementId(target.id);
    setDraftCodeWidth(String(target.width));
    setDraftCodeHeight(String(target.height));
    setDraftCodeContent(target.code);
    setDraftCodeFontSizeEm(String(target.fontSizeEm));
    setIsAddCodeModalOpen(true);
  };

  const openEditVideoModal = (elementId: string) => {
    const target = currentSlide.elements?.find(
      (element): element is Extract<typeof element, { type: "video" }> =>
        element.type === "video" && element.id === elementId,
    );
    if (!target) {
      showError("Video element not found.");
      return;
    }

    setEditingVideoElementId(target.id);
    setDraftVideoWidth(String(target.width));
    setDraftVideoHeight(String(target.height));
    setDraftVideoUrl(target.src);
    setDraftVideoAutoPlay(target.autoPlay);
    setIsAddVideoModalOpen(true);
  };

  const handleImageFileChange = (file: File | null) => {
    if (!file) {
      setDraftImageBase64("");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setDraftImageBase64(
        typeof reader.result === "string" ? reader.result : "",
      );
    };
    reader.onerror = () => {
      showError("Failed to read selected image file.");
      setDraftImageBase64("");
    };
    reader.readAsDataURL(file);
  };

  const openEditImageModal = (elementId: string) => {
    const target = currentSlide.elements?.find(
      (element): element is Extract<typeof element, { type: "image" }> =>
        element.type === "image" && element.id === elementId,
    );
    if (!target) {
      showError("Image element not found.");
      return;
    }

    setEditingImageElementId(target.id);
    setDraftImageWidth(String(target.width));
    setDraftImageHeight(String(target.height));
    setDraftImageUrl(target.src);
    setDraftImageBase64("");
    setDraftImageAlt(target.alt);
    setIsAddImageModalOpen(true);
  };

  const openEditTextModal = (elementId: string) => {
    const target = currentSlide.elements?.find(
      (element): element is Extract<typeof element, { type: "text" }> =>
        element.type === "text" && element.id === elementId,
    );
    if (!target) {
      showError("Text element not found.");
      return;
    }

    setEditingTextElementId(target.id);
    setDraftTextWidth(String(target.width));
    setDraftTextHeight(String(target.height));
    setDraftTextContent(target.text);
    setDraftTextFontSizeEm(String(target.fontSizeEm));
    setDraftTextColor(target.color);
    setDraftTextFontFamily(target.fontFamily ?? "Arial, sans-serif");
    setIsAddTextModalOpen(true);
  };

  const handleAddTextElement = async () => {
    if (!presentation) {
      return;
    }

    const width = Number(draftTextWidth);
    const height = Number(draftTextHeight);
    const fontSizeEm = Number(draftTextFontSizeEm);
    const color = draftTextColor.trim();
    const fontFamily = draftTextFontFamily;

    if (!Number.isFinite(width) || width <= 0 || width > 100) {
      showError("Text width must be a number between 0 and 100.");
      return;
    }

    if (!Number.isFinite(height) || height <= 0 || height > 100) {
      showError("Text height must be a number between 0 and 100.");
      return;
    }

    if (!Number.isFinite(fontSizeEm) || fontSizeEm <= 0) {
      showError("Font size must be a number greater than 0.");
      return;
    }

    if (!/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(color)) {
      showError("Text color must be a valid hex code.");
      return;
    }

    const nextSlides = updateCurrentSlide(
      slides,
      currentSlideIndex,
      (slide) => {
        const existingElements = slide.elements ?? [];
        if (editingTextElementId) {
          return {
            ...slide,
            elements: existingElements.map((element) => {
              if (
                element.type === "text" &&
                element.id === editingTextElementId
              ) {
                return {
                  ...element,
                  text: draftTextContent,
                  fontSizeEm,
                  color,
                  fontFamily,
                };
              }

              return element;
            }),
          };
        }

        return {
          ...slide,
          elements: [
            ...existingElements,
            {
              id: crypto.randomUUID(),
              type: "text" as const,
              x: 0,
              y: 0,
              width,
              height,
              layer: existingElements.length,
              text: draftTextContent,
              fontSizeEm,
              color,
              fontFamily,
            },
          ],
        };
      },
    );

    await persistPresentationUpdate({ slides: nextSlides });
    setIsAddTextModalOpen(false);
    resetTextDrafts();
  };

  const handleAddImageElement = async () => {
    if (!presentation) {
      return;
    }

    const width = Number(draftImageWidth);
    const height = Number(draftImageHeight);
    const src = draftImageUrl.trim() || draftImageBase64;
    const alt = draftImageAlt.trim();

    if (!Number.isFinite(width) || width <= 0 || width > 100) {
      showError("Image width must be a number between 0 and 100.");
      return;
    }

    if (!Number.isFinite(height) || height <= 0 || height > 100) {
      showError("Image height must be a number between 0 and 100.");
      return;
    }

    if (!src) {
      showError("Provide an image URL or upload an image file.");
      return;
    }

    if (!alt) {
      showError("Image alt description cannot be empty.");
      return;
    }

    const nextSlides = updateCurrentSlide(
      slides,
      currentSlideIndex,
      (slide) => {
        const existingElements = slide.elements ?? [];
        if (editingImageElementId) {
          return {
            ...slide,
            elements: existingElements.map((element) => {
              if (
                element.type === "image" &&
                element.id === editingImageElementId
              ) {
                return {
                  ...element,
                  src,
                  alt,
                };
              }

              return element;
            }),
          };
        }

        return {
          ...slide,
          elements: [
            ...existingElements,
            {
              id: crypto.randomUUID(),
              type: "image" as const,
              x: 0,
              y: 0,
              width,
              height,
              layer: existingElements.length,
              src,
              alt,
            },
          ],
        };
      },
    );

    await persistPresentationUpdate({ slides: nextSlides });
    setIsAddImageModalOpen(false);
    resetImageDrafts();
  };

  const handleAddVideoElement = async () => {
    if (!presentation) {
      return;
    }

    const width = Number(draftVideoWidth);
    const height = Number(draftVideoHeight);
    const src = draftVideoUrl.trim();

    if (!Number.isFinite(width) || width <= 0 || width > 100) {
      showError("Video width must be a number between 0 and 100.");
      return;
    }

    if (!Number.isFinite(height) || height <= 0 || height > 100) {
      showError("Video height must be a number between 0 and 100.");
      return;
    }

    if (!src) {
      showError("Video URL cannot be empty.");
      return;
    }

    const nextSlides = updateCurrentSlide(
      slides,
      currentSlideIndex,
      (slide) => {
        const existingElements = slide.elements ?? [];
        if (editingVideoElementId) {
          return {
            ...slide,
            elements: existingElements.map((element) => {
              if (
                element.type === "video" &&
                element.id === editingVideoElementId
              ) {
                return {
                  ...element,
                  src,
                  autoPlay: draftVideoAutoPlay,
                };
              }

              return element;
            }),
          };
        }

        return {
          ...slide,
          elements: [
            ...existingElements,
            {
              id: crypto.randomUUID(),
              type: "video" as const,
              x: 0,
              y: 0,
              width,
              height,
              layer: existingElements.length,
              src,
              autoPlay: draftVideoAutoPlay,
            },
          ],
        };
      },
    );

    await persistPresentationUpdate({ slides: nextSlides });
    setIsAddVideoModalOpen(false);
    resetVideoDrafts();
  };

  const handleAddCodeElement = async () => {
    if (!presentation) {
      return;
    }

    const width = Number(draftCodeWidth);
    const height = Number(draftCodeHeight);
    const fontSizeEm = Number(draftCodeFontSizeEm);

    if (!Number.isFinite(width) || width <= 0 || width > 100) {
      showError("Code width must be a number between 0 and 100.");
      return;
    }

    if (!Number.isFinite(height) || height <= 0 || height > 100) {
      showError("Code height must be a number between 0 and 100.");
      return;
    }

    if (!Number.isFinite(fontSizeEm) || fontSizeEm <= 0) {
      showError("Code font size must be a number greater than 0.");
      return;
    }

    const nextSlides = updateCurrentSlide(
      slides,
      currentSlideIndex,
      (slide) => {
        const existingElements = slide.elements ?? [];
        if (editingCodeElementId) {
          return {
            ...slide,
            elements: existingElements.map((element) => {
              if (
                element.type === "code" &&
                element.id === editingCodeElementId
              ) {
                return {
                  ...element,
                  code: draftCodeContent,
                  fontSizeEm,
                };
              }

              return element;
            }),
          };
        }

        return {
          ...slide,
          elements: [
            ...existingElements,
            {
              id: crypto.randomUUID(),
              type: "code" as const,
              x: 0,
              y: 0,
              width,
              height,
              layer: existingElements.length,
              code: draftCodeContent,
              fontSizeEm,
            },
          ],
        };
      },
    );

    await persistPresentationUpdate({ slides: nextSlides });
    setIsAddCodeModalOpen(false);
    resetCodeDrafts();
  };

  const handleDeleteSlide = async () => {
    if (!presentation) {
      return;
    }

    if (slides.length <= 1) {
      showError(
        "Cannot delete the only slide. Please delete the presentation instead.",
      );
      return;
    }

    const nextSlides = slides.filter((_, index) => index !== currentSlideIndex);
    await persistPresentationUpdate({ slides: nextSlides });
    setCurrentSlideIndex((prev) => Math.max(0, prev - 1));
  };

  const handlePreviousSlide = () => {
    setCurrentSlideIndex((prev) => Math.max(0, prev - 1));
  };

  const handleNextSlide = () => {
    setCurrentSlideIndex((prev) => Math.min(slides.length - 1, prev + 1));
  };

  const handleOpenPreview = () => {
    const route = buildPresentationPreviewRoute(presentationId);
    window.open(route, "_blank", "noopener,noreferrer");
  };

  const handleRestoreRevision = async (index: number) => {
    if (!presentation?.revisionHistory?.[index]) {
      return;
    }

    const revision = presentation.revisionHistory[index];
    await persistPresentationUpdate({
      name: revision.snapshot.name,
      description: revision.snapshot.description,
      thumbnail: revision.snapshot.thumbnail,
      defaultBackground: revision.snapshot.defaultBackground,
      slides: revision.snapshot.slides,
    });

    setCurrentSlideIndex(0);
    setIsRevisionHistoryOpen(false);
  };

  const slideElementEditHandlers = {
    text: openEditTextModal,
    image: openEditImageModal,
    video: openEditVideoModal,
    code: openEditCodeModal,
  };

  const handleMoveElement = async (elementId: string, x: number, y: number) => {
    if (!presentation) {
      return;
    }

    const nextSlides = updateCurrentSlide(
      slides,
      currentSlideIndex,
      (slide) => {
        const existingElements = slide.elements ?? [];
        return {
          ...slide,
          elements: existingElements.map((element) =>
            element.id === elementId ? { ...element, x, y } : element,
          ),
        };
      },
    );

    await persistPresentationUpdate({ slides: nextSlides });
  };

  const handleResizeElement = async (
    elementId: string,
    x: number,
    y: number,
    width: number,
    height: number,
  ) => {
    if (!presentation) {
      return;
    }

    const nextSlides = updateCurrentSlide(
      slides,
      currentSlideIndex,
      (slide) => {
        const existingElements = slide.elements ?? [];
        return {
          ...slide,
          elements: existingElements.map((element) =>
            element.id === elementId
              ? { ...element, x, y, width, height }
              : element,
          ),
        };
      },
    );

    await persistPresentationUpdate({ slides: nextSlides });
  };

  const handleDeleteElement = async (elementId: string) => {
    if (!presentation) {
      return;
    }

    const nextSlides = updateCurrentSlide(
      slides,
      currentSlideIndex,
      (slide) => {
        const existingElements = slide.elements ?? [];
        return {
          ...slide,
          elements: existingElements.filter(
            (element) => element.id !== elementId,
          ),
        };
      },
    );

    await persistPresentationUpdate({ slides: nextSlides });
  };

  const handleReorderSlides = async (fromIndex: number, toIndex: number) => {
    if (!presentation || fromIndex === toIndex) {
      return;
    }

    const nextSlides = [...slides];
    const [movedSlide] = nextSlides.splice(fromIndex, 1);
    if (!movedSlide) {
      return;
    }
    nextSlides.splice(toIndex, 0, movedSlide);

    let nextCurrentSlideIndex = currentSlideIndex;
    if (currentSlideIndex === fromIndex) {
      nextCurrentSlideIndex = toIndex;
    } else if (fromIndex < currentSlideIndex && currentSlideIndex <= toIndex) {
      nextCurrentSlideIndex = currentSlideIndex - 1;
    } else if (toIndex <= currentSlideIndex && currentSlideIndex < fromIndex) {
      nextCurrentSlideIndex = currentSlideIndex + 1;
    }

    await persistPresentationUpdate({ slides: nextSlides });
    setCurrentSlideIndex(nextCurrentSlideIndex);
  };

  if (isLoading) return <main className="p-6">Loading...</main>;
  if (!presentation) {
    return (
      <main className="min-h-screen bg-slate-50 p-6">
        <div className="mx-auto max-w-3xl rounded-xl border bg-white p-6">
          <p className="text-slate-700">Presentation not found.</p>
          <button
            type="button"
            onClick={() => navigateTo(ROUTES.dashboard)}
            className="mt-4 rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Back
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-5xl rounded-xl border bg-white p-6">
        <PresentationHeaderSection
          presentationName={presentation.name}
          onBack={() => navigateTo(ROUTES.dashboard)}
          onDeletePresentation={() => setIsDeleteOpen(true)}
          onEditTitle={openTitleModal}
          onEditThumbnail={openThumbnailModal}
        />

        <PresentationSlidesSection
          slides={slides}
          presentationDefaultBackground={presentation.defaultBackground}
          currentSlideIndex={currentSlideIndex}
          isSaving={isSavingMeta}
          onAddText={openAddTextModal}
          onAddImage={openAddImageModal}
          onAddVideo={openAddVideoModal}
          onAddCode={openAddCodeModal}
          onOpenBackgroundPicker={openBackgroundModal}
          onOpenPreview={handleOpenPreview}
          onOpenRevisionHistory={() => setIsRevisionHistoryOpen(true)}
          onEditElement={slideElementEditHandlers}
          onDeleteElement={handleDeleteElement}
          onMoveElement={handleMoveElement}
          onResizeElement={handleResizeElement}
          onAddSlide={handleAddSlide}
          onDeleteSlide={handleDeleteSlide}
          onReorderSlides={handleReorderSlides}
          onPreviousSlide={handlePreviousSlide}
          onNextSlide={handleNextSlide}
          onSelectSlide={setCurrentSlideIndex}
        />

        <PresentationAddTextModal
          isOpen={isAddTextModalOpen}
          isSaving={isSavingMeta}
          heading={editingTextElementId ? "Edit Text" : "Add Text"}
          submitLabel={editingTextElementId ? "Save" : "Add"}
          showSizeInputs={editingTextElementId === null}
          width={draftTextWidth}
          height={draftTextHeight}
          text={draftTextContent}
          fontSizeEm={draftTextFontSizeEm}
          color={draftTextColor}
          fontFamily={draftTextFontFamily}
          onWidthChange={setDraftTextWidth}
          onHeightChange={setDraftTextHeight}
          onTextChange={setDraftTextContent}
          onFontSizeEmChange={setDraftTextFontSizeEm}
          onColorChange={setDraftTextColor}
          onFontFamilyChange={setDraftTextFontFamily}
          onCancel={() => {
            setIsAddTextModalOpen(false);
            resetTextDrafts();
          }}
          onSave={handleAddTextElement}
        />

        <PresentationAddImageModal
          isOpen={isAddImageModalOpen}
          isSaving={isSavingMeta}
          heading={editingImageElementId ? "Edit Image" : "Add Image"}
          submitLabel={editingImageElementId ? "Save" : "Add"}
          showSizeInputs={editingImageElementId === null}
          width={draftImageWidth}
          height={draftImageHeight}
          imageUrl={draftImageUrl}
          alt={draftImageAlt}
          onWidthChange={setDraftImageWidth}
          onHeightChange={setDraftImageHeight}
          onImageUrlChange={setDraftImageUrl}
          onAltChange={setDraftImageAlt}
          onImageFileChange={handleImageFileChange}
          onCancel={() => {
            setIsAddImageModalOpen(false);
            resetImageDrafts();
          }}
          onSave={handleAddImageElement}
        />

        <PresentationAddVideoModal
          isOpen={isAddVideoModalOpen}
          isSaving={isSavingMeta}
          heading={editingVideoElementId ? "Edit Video" : "Add Video"}
          submitLabel={editingVideoElementId ? "Save" : "Add"}
          showSizeInputs={editingVideoElementId === null}
          width={draftVideoWidth}
          height={draftVideoHeight}
          videoUrl={draftVideoUrl}
          autoPlay={draftVideoAutoPlay}
          onWidthChange={setDraftVideoWidth}
          onHeightChange={setDraftVideoHeight}
          onVideoUrlChange={setDraftVideoUrl}
          onAutoPlayChange={setDraftVideoAutoPlay}
          onCancel={() => {
            setIsAddVideoModalOpen(false);
            resetVideoDrafts();
          }}
          onSave={handleAddVideoElement}
        />

        <PresentationAddCodeModal
          isOpen={isAddCodeModalOpen}
          isSaving={isSavingMeta}
          heading={editingCodeElementId ? "Edit Code" : "Add Code"}
          submitLabel={editingCodeElementId ? "Save" : "Add"}
          showSizeInputs={editingCodeElementId === null}
          width={draftCodeWidth}
          height={draftCodeHeight}
          code={draftCodeContent}
          fontSizeEm={draftCodeFontSizeEm}
          onWidthChange={setDraftCodeWidth}
          onHeightChange={setDraftCodeHeight}
          onCodeChange={setDraftCodeContent}
          onFontSizeEmChange={setDraftCodeFontSizeEm}
          onCancel={() => {
            setIsAddCodeModalOpen(false);
            resetCodeDrafts();
          }}
          onSave={handleAddCodeElement}
        />

        <PresentationTitleModal
          isOpen={isTitleModalOpen}
          value={draftTitle}
          isSaving={isSavingMeta}
          onChange={setDraftTitle}
          onCancel={() => setIsTitleModalOpen(false)}
          onSave={handleSaveTitle}
        />

        <PresentationThumbnailSection
          isOpen={isThumbnailModalOpen}
          presentationName={presentation.name}
          thumbnail={presentation.thumbnail ?? ""}
          draftThumbnail={draftThumbnail}
          isSaving={isSavingMeta}
          onThumbnailChange={setDraftThumbnail}
          onSaveThumbnail={handleSaveThumbnail}
          onClearThumbnail={handleClearThumbnail}
          onClose={() => setIsThumbnailModalOpen(false)}
        />

        <PresentationBackgroundModal
          isOpen={isBackgroundModalOpen}
          isSaving={isSavingMeta}
          slideType={draftSlideBackgroundType}
          slidePrimaryColor={draftSlideBackgroundPrimaryColor}
          slideSecondaryColor={draftSlideBackgroundSecondaryColor}
          slideImageUrl={draftSlideBackgroundImageUrl}
          defaultType={draftDefaultBackgroundType}
          defaultPrimaryColor={draftDefaultBackgroundPrimaryColor}
          defaultSecondaryColor={draftDefaultBackgroundSecondaryColor}
          defaultImageUrl={draftDefaultBackgroundImageUrl}
          onSlideTypeChange={setDraftSlideBackgroundType}
          onSlidePrimaryColorChange={setDraftSlideBackgroundPrimaryColor}
          onSlideSecondaryColorChange={setDraftSlideBackgroundSecondaryColor}
          onSlideImageUrlChange={setDraftSlideBackgroundImageUrl}
          onDefaultTypeChange={setDraftDefaultBackgroundType}
          onDefaultPrimaryColorChange={setDraftDefaultBackgroundPrimaryColor}
          onDefaultSecondaryColorChange={
            setDraftDefaultBackgroundSecondaryColor
          }
          onDefaultImageUrlChange={setDraftDefaultBackgroundImageUrl}
          onCancel={() => setIsBackgroundModalOpen(false)}
          onSave={handleSaveBackground}
        />

        <PresentationRevisionHistoryModal
          isOpen={isRevisionHistoryOpen}
          isSaving={isSavingMeta}
          history={presentation.revisionHistory ?? []}
          onRestore={handleRestoreRevision}
          onClose={() => setIsRevisionHistoryOpen(false)}
        />
      </div>

      <PresentationDeleteModal
        isOpen={isDeleteOpen}
        isDeleting={isDeleting}
        onCancel={() => setIsDeleteOpen(false)}
        onConfirm={handleDeletePresentation}
      />
    </main>
  );
};

export default PresentationEditPage;
