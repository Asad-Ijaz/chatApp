import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
// @ts-ignore - react-modal-image doesn't have types
import { Lightbox } from "react-modal-image";
import { ZoomIn } from "lucide-react";

interface ImageWithModalProps {
  src: string;
  alt?: string;
  width?: number;
  height?: number;
  className?: string;
  containerClassName?: string;
  fill?: boolean;
  isExternalUrl?: boolean;
  onError?: (e: React.SyntheticEvent<HTMLImageElement, Event>) => void;
}

const ImageWithModal: React.FC<ImageWithModalProps> = ({
  src,
  alt = "Image",
  width = 240,
  height = 240,
  className = "",
  containerClassName = "",
  fill = false,
  isExternalUrl = false,
  onError,
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Add CSS to position modal with top spacing
  useEffect(() => {
    const styleId = "react-modal-image-top-spacing";

    if (isModalOpen) {
      let style = document.getElementById(styleId) as HTMLStyleElement;

      if (!style) {
        style = document.createElement("style");
        style.id = styleId;
        document.head.appendChild(style);
      }

      style.textContent = `
        * {
          box-sizing: border-box;
        }
        .ril__outer,
        .ril__outerAnimating {
          position: fixed !important;
          top: 0 !important;
          left: 0 !important;
          right: 0 !important;
          bottom: 0 !important;
          width: 100vw !important;
          height: 100vh !important;
          padding: 0 !important;
          margin: 0 !important;
          align-items: center !important;
          justify-content: center !important;
          background-color: rgba(0, 0, 0, 0.9) !important;
          z-index: 99999 !important;
          transform: none !important;
        }
        .ril__outer *,
        .ril__outerAnimating * {
          box-sizing: border-box;
        }
        .ril__image {
          max-width: 100vw !important;
          max-height: 100vh !important;
          width: auto !important;
          height: auto !important;
          object-fit: contain !important;
        }
        .ril__imageContainer {
          max-width: 100vw !important;
          max-height: 100vh !important;
          display: flex !important;
          align-items: center !important;
          justify-content: center !important;
        }
        .ril__imagePrev,
        .ril__imageNext {
          max-width: 100vw !important;
          max-height: 100vh !important;
          width: auto !important;
          height: auto !important;
          object-fit: contain !important;
        }
        .__react_modal_image__header {
          display: flex !important;
          flex-direction: row-reverse !important;
          justify-content: space-between !important;
          align-items: center !important;
          padding: 10px !important;
          border-radius: 5px !important;
          box-shadow: 0 0 10px 0 rgba(0, 0, 0, 0.1) !important;
          position: fixed !important;
          top: 0 !important;
          left: 0 !important;
          right: 0 !important;
          z-index: 100000 !important;
        }
        html,
        body {
          overflow: hidden !important;
          position: relative !important;
        }
        #__next,
        [data-reactroot] {
          overflow: visible !important;
        }
      `;
    } else {
      // Remove style when modal closes
      const style = document.getElementById(styleId);
      if (style) {
        style.remove();
      }
      // Re-enable body scroll when modal closes
      if (typeof document !== "undefined") {
        document.body.style.overflow = "";
        document.documentElement.style.overflow = "";
      }
    }
  }, [isModalOpen]);

  const handleImageClick = () => {
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  return (
    <>
      <div
        className={`relative group cursor-pointer overflow-hidden ${fill ? "w-full h-full" : "w-full"} ${containerClassName}`}
        style={!fill ? { height: `${height}px` } : undefined}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onClick={handleImageClick}
      >
        {fill ? (
          <div className="relative w-full h-full">
            <Image
              src={src}
              alt={alt}
              fill
              className={className}
              unoptimized={isExternalUrl}
              onError={onError}
            />
          </div>
        ) : (
          <div className="relative w-full" style={{ height: `${height}px` }}>
            <Image
              src={src}
              alt={alt}
              fill
              className={className}
              unoptimized={isExternalUrl}
              onError={onError}
            />
          </div>
        )}
        {/* Zoom Icon Overlay */}
        {isHovered && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center transition-opacity duration-200 rounded-[8px] z-10">
            <ZoomIn className="w-8 h-8 text-white" />
          </div>
        )}
      </div>
      {/* React Modal Image - Render in portal to body */}
      {isModalOpen &&
        typeof window !== "undefined" &&
        createPortal(
          <Lightbox
            medium={src}
            large={src}
            alt={alt}
            onClose={handleCloseModal}
            hideDownload={false}
            hideZoom={false}
            imageBackgroundColor="#ffffff"
          />,
          document.body
        )}
    </>
  );
};

export default ImageWithModal;
