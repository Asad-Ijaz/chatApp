"use client";

import React from "react";
import { TooltipRenderProps } from "react-joyride";

interface CustomTooltipProps extends TooltipRenderProps {
  nextRouteName?: string | null;
  onNavigateToRoute?: () => void;
  isLastStepOnPage?: boolean;
  isLastStepOverall?: boolean;
  isFirstStepOnPage?: boolean;
  prevRouteName?: string | null;
  onNavigateToPrevRoute?: () => void;
}

const CustomTooltip: React.FC<CustomTooltipProps> = ({
  continuous,
  index,
  step,
  backProps,
  closeProps,
  primaryProps,
  tooltipProps,
  skipProps,
  // Custom props
  nextRouteName,
  onNavigateToRoute,
  isLastStepOnPage,
  isLastStepOverall: isLastOverallStep,
  isFirstStepOnPage,
  prevRouteName,
  onNavigateToPrevRoute,
}) => {
  const showNavigateNext =
    isLastStepOnPage && nextRouteName && !isLastOverallStep;
  const showNavigateBack = isFirstStepOnPage && prevRouteName;

  return (
    <div
      {...tooltipProps}
      style={{
        backgroundColor: "#FBF4E6",
        borderRadius: "16px",
        padding: "24px",
        maxWidth: "380px",
        boxShadow:
          "0 8px 32px rgba(0, 0, 0, 0.12), 0 2px 8px rgba(0, 0, 0, 0.08)",
        border: "1px solid rgba(0, 0, 0, 0.06)",
        fontFamily: "var(--font-acorn), sans-serif",
      }}
    >
      {/* Header with title and close */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          marginBottom: "8px",
        }}
      >
        {step.title && (
          <h3
            style={{
              margin: 0,
              fontSize: "18px",
              fontWeight: 600,
              color: "#1a1a1a",
              fontFamily: "var(--font-acorn), sans-serif",
              lineHeight: 1.3,
              flex: 1,
            }}
          >
            {step.title as string}
          </h3>
        )}
        <button
          {...closeProps}
          style={{
            background: "none",
            border: "none",
            fontSize: "18px",
            cursor: "pointer",
            color: "#9e9e9e",
            padding: "0 0 0 8px",
            lineHeight: 1,
            marginTop: "-2px",
          }}
          aria-label="Close"
        >
          ✕
        </button>
      </div>

      {/* Content */}
      <div
        style={{
          fontSize: "14px",
          color: "#616161",
          lineHeight: 1.6,
          marginBottom: "20px",
          fontFamily: "var(--font-ttCommons), sans-serif",
        }}
      >
        {step.content}
      </div>

      {/* Footer with buttons */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "8px",
        }}
      >
        {/* Skip button */}
        <button
          {...skipProps}
          style={{
            background: "none",
            border: "none",
            color: "#9e9e9e",
            fontSize: "13px",
            cursor: "pointer",
            padding: "6px 0",
            fontFamily: "var(--font-ttCommons), sans-serif",
          }}
        >
          Skip Tour
        </button>

        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          {/* Back button — navigate to previous route or normal back */}
          {(index > 0 || showNavigateBack) &&
            (showNavigateBack ? (
              <button
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateToPrevRoute?.();
                }}
                style={{
                  padding: "8px 16px",
                  borderRadius: "10px",
                  border: "1.5px solid #e0e0e0",
                  backgroundColor: "transparent",
                  color: "#616161",
                  cursor: "pointer",
                  fontSize: "13px",
                  fontWeight: 500,
                  fontFamily: "var(--font-ttCommons), sans-serif",
                  transition: "all 0.2s",
                }}
              >
                ← {prevRouteName}
              </button>
            ) : (
              <button
                {...backProps}
                style={{
                  padding: "8px 16px",
                  borderRadius: "10px",
                  border: "1.5px solid #e0e0e0",
                  backgroundColor: "transparent",
                  color: "#616161",
                  cursor: "pointer",
                  fontSize: "13px",
                  fontWeight: 500,
                  fontFamily: "var(--font-ttCommons), sans-serif",
                  transition: "all 0.2s",
                }}
              >
                Back
              </button>
            ))}

          {/* Next / Navigate / Finish button */}
          {showNavigateNext ? (
            <button
              onClick={(e) => {
                e.preventDefault();
                onNavigateToRoute?.();
              }}
              style={{
                padding: "8px 20px",
                borderRadius: "10px",
                border: "none",
                backgroundColor: "#317DF4",
                color: "#fff",
                cursor: "pointer",
                fontSize: "13px",
                fontWeight: 600,
                fontFamily: "var(--font-ttCommons), sans-serif",
                display: "flex",
                alignItems: "center",
                gap: "6px",
                transition: "all 0.2s",
              }}
            >
              Go to {nextRouteName} →
            </button>
          ) : isLastOverallStep ? (
            <button
              {...closeProps}
              style={{
                padding: "8px 20px",
                borderRadius: "10px",
                border: "none",
                backgroundColor: "#22c55e",
                color: "#fff",
                cursor: "pointer",
                fontSize: "13px",
                fontWeight: 600,
                fontFamily: "var(--font-ttCommons), sans-serif",
                transition: "all 0.2s",
              }}
            >
              Finish Tour ✓
            </button>
          ) : continuous ? (
            <button
              {...primaryProps}
              style={{
                padding: "8px 20px",
                borderRadius: "10px",
                border: "none",
                backgroundColor: "#317DF4",
                color: "#fff",
                cursor: "pointer",
                fontSize: "13px",
                fontWeight: 600,
                fontFamily: "var(--font-ttCommons), sans-serif",
                transition: "all 0.2s",
              }}
            >
              Next →
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default CustomTooltip;
