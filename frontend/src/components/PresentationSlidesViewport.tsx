import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneLight } from "react-syntax-highlighter/dist/esm/styles/prism";
import { type Slide, type SlideBackground } from "../services/store";

/**
 * A helper function to detect the programming language of a code snippet based on simple heuristics.
 */
const detectCodeLanguage = (code: string): "c" | "python" | "javascript" => {
  const trimmed = code.trim();

  if (/\b(def|import|from|print|elif|None|self)\b/.test(trimmed)) {
    return "python";
  }

  if (/\b(#include|printf|scanf|malloc|free|struct)\b/.test(trimmed)) {
    return "c";
  }

  return "javascript";
};

type Props = {
  currentSlide: Slide;
  presentationDefaultBackground?: SlideBackground;
  totalSlides: number;
  currentSlideIndex: number;
  hasMultipleSlides: boolean;
  isPreviewMode?: boolean;
  onEditText: (_elementId: string) => void;
  onEditImage: (_elementId: string) => void;
  onEditVideo: (_elementId: string) => void;
  onEditCode: (_elementId: string) => void;
  onDeleteElement: (_elementId: string) => void;
  onMoveElement: (_elementId: string, _x: number, _y: number) => void;
  onResizeElement: (
    _elementId: string,
    _x: number,
    _y: number,
    _width: number,
    _height: number,
  ) => void;
  onPreviousSlide: () => void;
  onNextSlide: () => void;
};

/**
 * The main section of the presentation editor that manages the display and editing of slides.
 */
const PresentationSlidesViewport = ({
  currentSlide,
  presentationDefaultBackground,
  totalSlides,
  currentSlideIndex,
  hasMultipleSlides,
  isPreviewMode = false,
  onEditText,
  onEditImage,
  onEditVideo,
  onEditCode,
  onDeleteElement,
  onMoveElement,
  onResizeElement,
  onPreviousSlide,
  onNextSlide,
}: Props) => {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [selectedElementId, setSelectedElementId] = useState<string | null>(
    null,
  );
  const [draggingElementId, setDraggingElementId] = useState<string | null>(
    null,
  );
  const [frameOverrides, setFrameOverrides] = useState<
    Record<string, { x: number; y: number; width: number; height: number }>
  >({});
  const dragRef = useRef<{
    id: string;
    mode: "move" | "resize";
    corner?: "tl" | "tr" | "bl" | "br";
    pointerId: number;
    startClientX: number;
    startClientY: number;
    startX: number;
    startY: number;
    width: number;
    height: number;
  } | null>(null);

  const textElements =
    currentSlide.elements?.filter((element) => element.type === "text") ?? [];
  const imageElements =
    currentSlide.elements?.filter((element) => element.type === "image") ?? [];
  const videoElements =
    currentSlide.elements?.filter((element) => element.type === "video") ?? [];
  const codeElements =
    currentSlide.elements?.filter((element) => element.type === "code") ?? [];

  const effectiveBackground = currentSlide.background ??
    presentationDefaultBackground ?? {
    type: "solid" as const,
    color: "#ffffff",
  };

  const backgroundStyle =
    effectiveBackground.type === "solid"
      ? { backgroundColor: effectiveBackground.color }
      : effectiveBackground.type === "gradient"
        ? {
          backgroundImage: `linear-gradient(135deg, ${effectiveBackground.from}, ${effectiveBackground.to})`,
        }
        : {
          backgroundImage: `url(${effectiveBackground.src})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        };

  const handleSlideViewportKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!hasMultipleSlides) {
      return;
    }

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      onPreviousSlide();
    }

    if (event.key === "ArrowRight") {
      event.preventDefault();
      onNextSlide();
    }
  };

  const handleTextEditKeyDown = (
    event: KeyboardEvent<HTMLDivElement>,
    elementId: string,
  ) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onEditText(elementId);
    }
  };

  const handleImageEditKeyDown = (
    event: KeyboardEvent<HTMLDivElement>,
    elementId: string,
  ) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onEditImage(elementId);
    }
  };

  const handleVideoEditKeyDown = (
    event: KeyboardEvent<HTMLElement>,
    elementId: string,
  ) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onEditVideo(elementId);
    }
  };

  const handleCodeEditKeyDown = (
    event: KeyboardEvent<HTMLDivElement>,
    elementId: string,
  ) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onEditCode(elementId);
    }
  };

  const clamp = (value: number, min: number, max: number) => {
    return Math.min(Math.max(value, min), max);
  };

  const isClose = (a: number, b: number) => Math.abs(a - b) < 0.01;

  const getFrame = (element: {
    id: string;
    x: number;
    y: number;
    width: number;
    height: number;
  }) => {
    return (
      frameOverrides[element.id] ?? {
        x: element.x,
        y: element.y,
        width: element.width,
        height: element.height,
      }
    );
  };

  const beginMoveDrag = (
    event: PointerEvent<HTMLDivElement>,
    element: {
      id: string;
      x: number;
      y: number;
      width: number;
      height: number;
    },
  ) => {
    if (isPreviewMode) {
      return;
    }
    if (event.pointerType === "mouse" && event.button !== 0) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();
    const frame = getFrame(element);

    setSelectedElementId(element.id);
    setDraggingElementId(element.id);
    dragRef.current = {
      id: element.id,
      mode: "move",
      pointerId: event.pointerId,
      startClientX: event.clientX,
      startClientY: event.clientY,
      startX: frame.x,
      startY: frame.y,
      width: frame.width,
      height: frame.height,
    };

    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const beginResizeDrag = (
    event: PointerEvent<HTMLDivElement>,
    element: {
      id: string;
      x: number;
      y: number;
      width: number;
      height: number;
    },
    corner: "tl" | "tr" | "bl" | "br",
  ) => {
    if (isPreviewMode) {
      return;
    }
    if (event.pointerType === "mouse" && event.button !== 0) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();
    const frame = getFrame(element);

    setSelectedElementId(element.id);
    setDraggingElementId(element.id);
    dragRef.current = {
      id: element.id,
      mode: "resize",
      corner,
      pointerId: event.pointerId,
      startClientX: event.clientX,
      startClientY: event.clientY,
      startX: frame.x,
      startY: frame.y,
      width: frame.width,
      height: frame.height,
    };

    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handleViewportPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) {
      return;
    }

    const viewport = viewportRef.current;
    if (!viewport) {
      return;
    }

    const rect = viewport.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) {
      return;
    }

    const deltaXPercent =
      ((event.clientX - drag.startClientX) / rect.width) * 100;
    const deltaYPercent =
      ((event.clientY - drag.startClientY) / rect.height) * 100;
    if (drag.mode === "move") {
      const nextX = clamp(drag.startX + deltaXPercent, 0, 100 - drag.width);
      const nextY = clamp(drag.startY + deltaYPercent, 0, 100 - drag.height);

      setFrameOverrides((prev) => ({
        ...prev,
        [drag.id]: {
          x: nextX,
          y: nextY,
          width: drag.width,
          height: drag.height,
        },
      }));
      return;
    }

    const minSize = 1;
    let nextX = drag.startX;
    let nextY = drag.startY;
    let nextWidth = drag.width;
    let nextHeight = drag.height;

    if (drag.corner === "br") {
      nextWidth = clamp(drag.width + deltaXPercent, minSize, 100 - drag.startX);
      nextHeight = clamp(
        drag.height + deltaYPercent,
        minSize,
        100 - drag.startY,
      );
    } else if (drag.corner === "tr") {
      nextWidth = clamp(drag.width + deltaXPercent, minSize, 100 - drag.startX);
      nextY = clamp(
        drag.startY + deltaYPercent,
        0,
        drag.startY + drag.height - minSize,
      );
      nextHeight = drag.startY + drag.height - nextY;
    } else if (drag.corner === "bl") {
      nextX = clamp(
        drag.startX + deltaXPercent,
        0,
        drag.startX + drag.width - minSize,
      );
      nextWidth = drag.startX + drag.width - nextX;
      nextHeight = clamp(
        drag.height + deltaYPercent,
        minSize,
        100 - drag.startY,
      );
    } else if (drag.corner === "tl") {
      nextX = clamp(
        drag.startX + deltaXPercent,
        0,
        drag.startX + drag.width - minSize,
      );
      nextY = clamp(
        drag.startY + deltaYPercent,
        0,
        drag.startY + drag.height - minSize,
      );
      nextWidth = drag.startX + drag.width - nextX;
      nextHeight = drag.startY + drag.height - nextY;
    }

    setFrameOverrides((prev) => ({
      ...prev,
      [drag.id]: { x: nextX, y: nextY, width: nextWidth, height: nextHeight },
    }));
  };

  const handleViewportPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) {
      return;
    }

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    const finalFrame = frameOverrides[drag.id] ?? {
      x: drag.startX,
      y: drag.startY,
      width: drag.width,
      height: drag.height,
    };

    dragRef.current = null;
    setDraggingElementId(null);
    const didFrameChange =
      !isClose(finalFrame.x, drag.startX) ||
      !isClose(finalFrame.y, drag.startY) ||
      !isClose(finalFrame.width, drag.width) ||
      !isClose(finalFrame.height, drag.height);

    if (!didFrameChange) {
      setFrameOverrides((prev) => {
        const next = { ...prev };
        delete next[drag.id];
        return next;
      });
      return;
    }

    if (drag.mode === "move") {
      onMoveElement(drag.id, finalFrame.x, finalFrame.y);
    } else {
      onResizeElement(
        drag.id,
        finalFrame.x,
        finalFrame.y,
        finalFrame.width,
        finalFrame.height,
      );
    }

    setFrameOverrides((prev) => {
      const next = { ...prev };
      delete next[drag.id];
      return next;
    });
  };

  const renderMoveHandles = (element: {
    id: string;
    x: number;
    y: number;
    width: number;
    height: number;
  }) => {
    if (isPreviewMode || selectedElementId !== element.id) {
      return null;
    }

    const handleClass =
      "absolute -translate-x-1/2 -translate-y-1/2 bg-slate-900";

    return (
      <>
        <div
          className={handleClass}
          style={{
            left: "0%",
            top: "0%",
            width: 5,
            height: 5,
            cursor: "nwse-resize",
            touchAction: "none",
          }}
          onPointerDown={(event) => beginResizeDrag(event, element, "tl")}
        />
        <div
          className={handleClass}
          style={{
            left: "100%",
            top: "0%",
            width: 5,
            height: 5,
            cursor: "nesw-resize",
            touchAction: "none",
          }}
          onPointerDown={(event) => beginResizeDrag(event, element, "tr")}
        />
        <div
          className={handleClass}
          style={{
            left: "0%",
            top: "100%",
            width: 5,
            height: 5,
            cursor: "nesw-resize",
            touchAction: "none",
          }}
          onPointerDown={(event) => beginResizeDrag(event, element, "bl")}
        />
        <div
          className={handleClass}
          style={{
            left: "100%",
            top: "100%",
            width: 5,
            height: 5,
            cursor: "nwse-resize",
            touchAction: "none",
          }}
          onPointerDown={(event) => beginResizeDrag(event, element, "br")}
        />
      </>
    );
  };

  return (
    <div
      ref={viewportRef}
      className={[
        "relative aspect-video w-full overflow-hidden focus:outline-none focus:ring-2 focus:ring-slate-400",
        isPreviewMode ? "" : "rounded-xl border border-slate-200",
      ].join(" ")}
      role="group"
      aria-label={`Slide ${currentSlideIndex + 1} of ${totalSlides}`}
      tabIndex={0}
      onKeyDown={handleSlideViewportKeyDown}
      onClick={() => setSelectedElementId(null)}
      onPointerMove={handleViewportPointerMove}
      onPointerUp={handleViewportPointerUp}
      onPointerCancel={handleViewportPointerUp}
      style={backgroundStyle}
    >
      {hasMultipleSlides && (
        <>
          <button
            type="button"
            onClick={onPreviousSlide}
            disabled={currentSlideIndex === 0}
            aria-label="Go to previous slide"
            className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full border border-slate-300 bg-white/90 px-3 py-2 text-sm font-semibold text-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {"<"}
          </button>
          <button
            type="button"
            onClick={onNextSlide}
            disabled={currentSlideIndex === totalSlides - 1}
            aria-label="Go to next slide"
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full border border-slate-300 bg-white/90 px-3 py-2 text-sm font-semibold text-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {">"}
          </button>
        </>
      )}

      {textElements.map((element) => (
        <div
          key={element.id}
          className={[
            "absolute box-border overflow-hidden bg-white",
            isPreviewMode ? "" : "border border-slate-300",
          ].join(" ")}
          role="button"
          aria-label="Edit text element"
          tabIndex={0}
          onKeyDown={(event) => handleTextEditKeyDown(event, element.id)}
          onClick={(event) => {
            event.stopPropagation();
            setSelectedElementId(element.id);
          }}
          onDoubleClickCapture={() => onEditText(element.id)}
          onDoubleClick={() => onEditText(element.id)}
          onContextMenu={(event) => {
            if (isPreviewMode) return;
            event.preventDefault();
            event.stopPropagation();
            onDeleteElement(element.id);
          }}
          onPointerDown={(event) => beginMoveDrag(event, element)}
          style={{
            left: `${getFrame(element).x}%`,
            top: `${getFrame(element).y}%`,
            width: `${getFrame(element).width}%`,
            height: `${getFrame(element).height}%`,
            zIndex: draggingElementId === element.id ? 9999 : element.layer + 1,
            cursor: isPreviewMode ? "default" : "move",
            touchAction: "none",
          }}
        >
          <div
            className="h-full w-full overflow-auto p-2 text-left"
            onDoubleClickCapture={() => onEditText(element.id)}
            onDoubleClick={() => onEditText(element.id)}
            style={{
              fontSize: `${element.fontSizeEm}em`,
              color: element.color,
              fontFamily: element.fontFamily ?? "Arial, sans-serif",
            }}
          >
            {element.text}
          </div>
          {renderMoveHandles(element)}
        </div>
      ))}

      {imageElements.map((element) => (
        <div
          key={element.id}
          className={[
            "absolute box-border overflow-hidden bg-white",
            isPreviewMode ? "" : "border border-slate-300",
          ].join(" ")}
          role="button"
          aria-label="Edit image element"
          tabIndex={0}
          onKeyDown={(event) => handleImageEditKeyDown(event, element.id)}
          onClick={(event) => {
            event.stopPropagation();
            setSelectedElementId(element.id);
          }}
          onDoubleClickCapture={() => onEditImage(element.id)}
          onDoubleClick={() => onEditImage(element.id)}
          onContextMenu={(event) => {
            if (isPreviewMode) return;
            event.preventDefault();
            event.stopPropagation();
            onDeleteElement(element.id);
          }}
          onPointerDown={(event) => beginMoveDrag(event, element)}
          style={{
            left: `${getFrame(element).x}%`,
            top: `${getFrame(element).y}%`,
            width: `${getFrame(element).width}%`,
            height: `${getFrame(element).height}%`,
            zIndex: draggingElementId === element.id ? 9999 : element.layer + 1,
            cursor: isPreviewMode ? "default" : "move",
            touchAction: "none",
          }}
        >
          <img
            src={element.src}
            alt={element.alt}
            className="h-full w-full object-contain object-center"
            onDoubleClickCapture={() => onEditImage(element.id)}
            onDoubleClick={() => onEditImage(element.id)}
          />
          {renderMoveHandles(element)}
        </div>
      ))}

      {videoElements.map((element) => (
        <div
          key={element.id}
          className={[
            "absolute box-border overflow-hidden bg-slate-900 p-1",
            isPreviewMode ? "" : "border-2 border-slate-400",
          ].join(" ")}
          role="button"
          aria-label="Edit video element"
          title="Double-click border to edit video"
          tabIndex={0}
          onKeyDown={(event) => handleVideoEditKeyDown(event, element.id)}
          onClick={(event) => {
            event.stopPropagation();
            setSelectedElementId(element.id);
          }}
          onDoubleClickCapture={() => onEditVideo(element.id)}
          onDoubleClick={() => onEditVideo(element.id)}
          onContextMenu={(event) => {
            if (isPreviewMode) return;
            event.preventDefault();
            event.stopPropagation();
            onDeleteElement(element.id);
          }}
          onPointerDown={(event) => beginMoveDrag(event, element)}
          style={{
            left: `${getFrame(element).x}%`,
            top: `${getFrame(element).y}%`,
            width: `${getFrame(element).width}%`,
            height: `${getFrame(element).height}%`,
            zIndex: draggingElementId === element.id ? 9999 : element.layer + 1,
            cursor: isPreviewMode ? "default" : "move",
            touchAction: "none",
          }}
        >
          <div className="h-full w-full overflow-hidden rounded-sm bg-black">
            <iframe
              src={`${element.src}${element.src.includes("?") ? "&" : "?"}autoplay=${element.autoPlay ? "1" : "0"}`}
              title="Embedded YouTube Video"
              className="h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          </div>
          {renderMoveHandles(element)}
        </div>
      ))}

      {codeElements.map((element) => (
        <div
          key={element.id}
          className={[
            "absolute box-border overflow-hidden bg-white",
            isPreviewMode ? "" : "border border-slate-300",
          ].join(" ")}
          role="button"
          aria-label="Edit code element"
          tabIndex={0}
          onKeyDown={(event) => handleCodeEditKeyDown(event, element.id)}
          onClick={(event) => {
            event.stopPropagation();
            setSelectedElementId(element.id);
          }}
          onDoubleClickCapture={() => onEditCode(element.id)}
          onDoubleClick={() => onEditCode(element.id)}
          onContextMenu={(event) => {
            if (isPreviewMode) return;
            event.preventDefault();
            event.stopPropagation();
            onDeleteElement(element.id);
          }}
          onPointerDown={(event) => beginMoveDrag(event, element)}
          style={{
            left: `${getFrame(element).x}%`,
            top: `${getFrame(element).y}%`,
            width: `${getFrame(element).width}%`,
            height: `${getFrame(element).height}%`,
            zIndex: draggingElementId === element.id ? 9999 : element.layer + 1,
            cursor: isPreviewMode ? "default" : "move",
            touchAction: "none",
          }}
        >
          <div
            className="h-full w-full overflow-auto"
            onDoubleClickCapture={() => onEditCode(element.id)}
            onDoubleClick={() => onEditCode(element.id)}
          >
            <SyntaxHighlighter
              language={detectCodeLanguage(element.code)}
              style={oneLight}
              customStyle={{
                margin: 0,
                minHeight: "100%",
                fontSize: `${element.fontSizeEm}em`,
              }}
              wrapLongLines={false}
            >
              {element.code}
            </SyntaxHighlighter>
          </div>
          {renderMoveHandles(element)}
        </div>
      ))}

      <div className="absolute bottom-3 left-3 rounded bg-slate-900/85 px-2 py-1 text-xs font-medium text-white">
        Slide {currentSlideIndex + 1}
      </div>
    </div>
  );
};

export default PresentationSlidesViewport;
