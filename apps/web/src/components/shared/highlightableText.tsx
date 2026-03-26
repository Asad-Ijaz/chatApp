"use client";

import React, { useState, useRef, useEffect } from "react";
import { X } from "lucide-react";
import { Typography } from "@/components/shared/typography";

interface HighlightableTextProps {
  text: string;
  questionId?: string;
  className?: string;
  onHighlightChange?: (ranges: HighlightRange[], questionId?: string) => void;
  initialHighlights?: HighlightRange[];
}

export interface HighlightRange {
  start: number;
  end: number;
}

const HighlightableText: React.FC<HighlightableTextProps> = ({
  text,
  questionId,
  className = "",
  onHighlightChange,
  initialHighlights = [],
}) => {
  const [highlights, setHighlights] =
    useState<HighlightRange[]>(initialHighlights);
  const [isHighlightMode, setIsHighlightMode] = useState(true);
  const [hoveredHighlightIndex, setHoveredHighlightIndex] = useState<
    number | null
  >(null);
  const [highlightPositions, setHighlightPositions] = useState<
    Map<number, { top: number; left: number }>
  >(new Map());
  const textRef = useRef<HTMLDivElement>(null);
  const selectionTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Update highlights when initialHighlights change
  useEffect(() => {
    setHighlights(initialHighlights);
  }, [initialHighlights]);

  // Reset highlights when question changes
  useEffect(() => {
    setHighlights([]);
    setIsHighlightMode(true);
    setHighlightPositions(new Map());
  }, [questionId]);

  // Calculate positions for cross buttons
  useEffect(() => {
    if (!textRef.current || highlights.length === 0) {
      setHighlightPositions(new Map());
      return;
    }

    // Use requestAnimationFrame to ensure DOM is updated
    requestAnimationFrame(() => {
      if (!textRef.current) return;

      const textElement = textRef.current.querySelector(
        "[data-text-content]"
      ) as HTMLElement;
      if (!textElement) return;

      const positions = new Map<number, { top: number; left: number }>();
      const highlightMarks = textElement.querySelectorAll(
        "mark[data-highlight-index]"
      );

      highlightMarks.forEach((mark) => {
        const markElement = mark as HTMLElement;
        const index = parseInt(
          markElement.getAttribute("data-highlight-index") || "-1"
        );
        if (index !== -1) {
          const rect = markElement.getBoundingClientRect();
          const containerRect = textElement.getBoundingClientRect();
          const containerParent = textRef.current?.querySelector(
            ".relative"
          ) as HTMLElement;
          const parentRect =
            containerParent?.getBoundingClientRect() || containerRect;

          positions.set(index, {
            top: rect.top - parentRect.top + rect.height / 2 - 20,
            left: rect.right - parentRect.left + 0 - 10,
          });
        }
      });

      setHighlightPositions(positions);
    });
  }, [highlights, text]);

  // Apply highlights to the text (and also render the base HTML)
  const applyHighlights = () => {
    if (!textRef.current) return;

    const textElement = textRef.current.querySelector(
      "[data-text-content]"
    ) as HTMLElement;
    if (!textElement) return;

    // Always start from the original HTML so DOM matches `text`
    textElement.innerHTML = text || "";

    if (!highlights.length) return;

    // Apply highlights by walking text nodes so indices are based on visible text
    const sortedHighlights = [...highlights].sort((a, b) => a.start - b.start);

    sortedHighlights.forEach((range) => {
      const originalIndex = highlights.findIndex(
        (h) => h.start === range.start && h.end === range.end
      );

      let currentOffset = 0;
      const walker = document.createTreeWalker(
        textElement,
        NodeFilter.SHOW_TEXT,
        null
      );

      let node: Node | null;
      while ((node = walker.nextNode())) {
        const textNode = node as Text;
        const nodeText = textNode.textContent || "";
        const start = currentOffset;
        const end = currentOffset + nodeText.length;

        // If this node doesn't intersect the highlight range, skip it
        if (range.end <= start || range.start >= end) {
          currentOffset = end;
          continue;
        }

        const nodeStart = Math.max(0, range.start - start);
        const nodeEnd = Math.min(nodeText.length, range.end - start);

        if (nodeStart >= nodeEnd) {
          currentOffset = end;
          continue;
        }

        const before = nodeText.slice(0, nodeStart);
        const highlighted = nodeText.slice(nodeStart, nodeEnd);
        const after = nodeText.slice(nodeEnd);

        const mark = document.createElement("mark");
        mark.className =
          "bg-yellow-300 text-black relative inline highlight-mark cursor-pointer";
        mark.setAttribute("data-highlight-index", originalIndex.toString());
        mark.textContent = highlighted;

        const parent = textNode.parentNode;
        if (!parent) break;

        if (before) {
          parent.insertBefore(document.createTextNode(before), textNode);
        }
        parent.insertBefore(mark, textNode);
        if (after) {
          parent.insertBefore(document.createTextNode(after), textNode);
        }
        parent.removeChild(textNode);

        // This range has been applied; move to next one
        break;
      }
    });
  };

  useEffect(() => {
    applyHighlights();

    // Add style to ensure mark elements show pointer cursor
    const styleId = "highlightable-text-cursor-style";
    let styleElement = document.getElementById(styleId) as HTMLStyleElement;
    if (!styleElement) {
      styleElement = document.createElement("style");
      styleElement.id = styleId;
      styleElement.textContent = `
        mark.highlight-mark {
          cursor: default  !important;
        }
      `;
      document.head.appendChild(styleElement);
    }

    return () => {
      // Cleanup: remove style when component unmounts (only if no other instances exist)
      // Note: We keep the style in the document as it's shared across instances
    };
  }, [highlights, text]);

  // Handle mouse events on highlight marks
  useEffect(() => {
    if (!textRef.current) return;

    const textElement = textRef.current.querySelector("[data-text-content]");
    if (!textElement) return;

    const handleMouseOver = (e: Event) => {
      const target = e.target as HTMLElement;
      // Check if we're hovering over a mark or its children
      const mark = target.closest("mark[data-highlight-index]") as HTMLElement;
      if (mark) {
        const index = parseInt(
          mark.getAttribute("data-highlight-index") || "-1"
        );
        if (index !== -1) {
          setHoveredHighlightIndex(index);
        }
      }
    };

    const handleMouseOut = (e: Event) => {
      const target = e.target as HTMLElement;
      const relatedTarget = (e as MouseEvent).relatedTarget as HTMLElement;

      // Check if we're leaving a mark and not entering another mark or the button
      const mark = target.closest("mark[data-highlight-index]") as HTMLElement;
      const nextMark = relatedTarget?.closest(
        "mark[data-highlight-index]"
      ) as HTMLElement;
      const nextButton = relatedTarget?.closest(
        ".highlight-remove-btn"
      ) as HTMLElement;

      if (mark && !nextMark && !nextButton) {
        // Small delay to allow moving to the button
        setTimeout(() => {
          if (!textRef.current?.querySelector(".highlight-remove-btn:hover")) {
            setHoveredHighlightIndex(null);
          }
        }, 100);
      }
    };

    textElement.addEventListener("mouseover", handleMouseOver, true);
    textElement.addEventListener("mouseout", handleMouseOut, true);

    return () => {
      textElement.removeEventListener("mouseover", handleMouseOver, true);
      textElement.removeEventListener("mouseout", handleMouseOut, true);
    };
  }, [highlights]);

  const handleMouseUp = () => {
    if (!isHighlightMode || !textRef.current) return;

    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;

    const range = selection.getRangeAt(0);
    const selectedText = range.toString().trim();

    if (selectedText.length === 0) return;

    const textContentElement = textRef.current.querySelector(
      "[data-text-content]"
    );

    if (
      !textContentElement ||
      !textContentElement.contains(range.commonAncestorContainer)
    )
      return;

    if (selectionTimeoutRef.current) {
      clearTimeout(selectionTimeoutRef.current);
    }

    selectionTimeoutRef.current = setTimeout(() => {
      addHighlight(range);
      selection.removeAllRanges();
    }, 100);
  };

  const addHighlight = (range: Range) => {
    if (!textRef.current) return;

    const plainText = text;
    const textContentElement = textRef.current.querySelector(
      "[data-text-content]"
    );
    if (!textContentElement) return;

    const containerRange = document.createRange();
    containerRange.selectNodeContents(textContentElement);

    const startRange = document.createRange();
    startRange.setStart(
      containerRange.startContainer,
      containerRange.startOffset
    );
    startRange.setEnd(range.startContainer, range.startOffset);

    const startText = startRange.toString();
    const startOffset = startText.length;

    const endRange = document.createRange();
    endRange.setStart(
      containerRange.startContainer,
      containerRange.startOffset
    );
    endRange.setEnd(range.endContainer, range.endOffset);

    const endText = endRange.toString();
    const endOffset = endText.length;

    if (
      startOffset >= endOffset ||
      startOffset < 0 ||
      endOffset > plainText.length ||
      startOffset === endOffset
    )
      return;

    const overlaps = highlights.some(
      (h) =>
        (startOffset >= h.start && startOffset < h.end) ||
        (endOffset > h.start && endOffset <= h.end) ||
        (startOffset <= h.start && endOffset >= h.end)
    );

    if (overlaps) return;

    const newHighlight: HighlightRange = {
      start: startOffset,
      end: endOffset,
    };

    const newHighlights = [...highlights, newHighlight].sort(
      (a, b) => a.start - b.start
    );
    setHighlights(newHighlights);
    onHighlightChange?.(newHighlights, questionId);
  };

  const removeHighlight = (index: number, e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
      e.preventDefault();
    }
    const newHighlights = highlights.filter((_, i) => i !== index);
    setHighlights(newHighlights);
    onHighlightChange?.(newHighlights, questionId);
    setHoveredHighlightIndex(null);
  };

  useEffect(() => {
    return () => {
      if (selectionTimeoutRef.current) {
        clearTimeout(selectionTimeoutRef.current);
      }
    };
  }, []);

  return (
    <div
      ref={textRef}
      className={`relative w-full ${className}`}
      onMouseUp={handleMouseUp}
      style={{
        userSelect: isHighlightMode ? "text" : "auto",
        cursor: isHighlightMode ? "text" : "default",
      }}
    >
      <div className="relative w-full">
        <div className="w-full min-w-0 overflow-hidden">
          <Typography
            variant="TMedium16"
            as="div"
            className="!font-arial w-full min-w-0"
          >
            <div className="ql-snow qlsnowEditor w-full min-w-0">
              <div
                data-text-content
                className="ql-editor w-full max-w-full min-w-0 break-words [overflow-wrap:anywhere]"
              // style={{ wordBreak: "break-word", overflowWrap: "break-word" }}
              />
            </div>
          </Typography>
        </div>
        {/* Cross buttons for each highlight */}
        {highlights.map((_, index) => {
          const position = highlightPositions.get(index);
          const isHovered = hoveredHighlightIndex === index;

          if (!position) return null;

          return (
            <button
              key={`highlight-btn-${index}`}
              onClick={(e) => removeHighlight(index, e)}
              onMouseEnter={() => setHoveredHighlightIndex(index)}
              onMouseLeave={() => {
                // Delay to check if mouse moved to another highlight
                setTimeout(() => {
                  const hoveredMark = document.querySelector(
                    "mark[data-highlight-index]:hover"
                  );
                  if (!hoveredMark) {
                    setHoveredHighlightIndex(null);
                  }
                }, 50);
              }}
              className={`highlight-remove-btn absolute z-50 transition-all duration-200 ${isHovered
                ? "opacity-100 pointer-events-auto scale-100"
                : "opacity-0 pointer-events-none scale-95"
                }`}
              style={{
                top: `${position.top}px`,
                left: `${position.left}px`,
                transform: "translateY(-50%)",
              }}
              title="Remove highlight"
            >
              <div className="w-5 h-5 rounded-full bg-red-400 hover:bg-red-300 flex items-center justify-center shadow-md transition-colors cursor-pointer">
                <X className="w-3 h-3 text-white" />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default HighlightableText;
