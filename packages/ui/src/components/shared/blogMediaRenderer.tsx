'use client'
import React, { useState, useEffect } from "react";
import Image from "next/image";
import YouTubeVideo, { extractVideoId } from "./youtubeVideo";
import { cn } from "@/lib/utils";
import { AlertCircle, Image as ImageIcon, Video as VideoIcon, FileWarning, HelpCircle } from "lucide-react";

interface BlogMediaRendererProps {
  url: string;
  alt: string;
  type?: "image" | "video";
  fallbackImage?: string;
  className?: string;
  priority?: boolean;
  fill?: boolean;
  width?: number;
  height?: number;
  onLoadingError?: (hasError: boolean) => void;
}

const BlogMediaRenderer: React.FC<BlogMediaRendererProps> = ({
  url,
  alt,
  type,
  fallbackImage = "https://res.cloudinary.com/dfdags9v9/image/upload/v1767104912/Screenshot_2025-12-30_at_18.28.26_m2b3kg.png",
  className,
  priority = false,
  fill = false,
  width,
  height,
  onLoadingError,
}) => {
  const [hasError, setHasError] = useState(false);
  
  const onLoadingErrorRef = React.useRef(onLoadingError);

  useEffect(() => {
    onLoadingErrorRef.current = onLoadingError;
  }, [onLoadingError]);

  useEffect(() => {
    setHasError(false);
    onLoadingErrorRef.current?.(false);
  }, [url]);

  useEffect(() => {
    if (hasError) {
      onLoadingErrorRef.current?.(true);
    }
  }, [hasError]);

  const getVimeoEmbedUrl = (url: string): string | null => {
    const match = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
    if (match && match[1]) {
      return `https://player.vimeo.com/video/${match[1]}?badge=0&autopause=0&player_id=0&app_id=58479`;
    }
    return null;
  };

  const youtubeId = extractVideoId(url);
  const vimeoUrl = getVimeoEmbedUrl(url);
  const videoExts = [".mp4", ".webm", ".ogg", ".mov", ".m4v", ".mkv", ".avi", ".wmv", ".flv", ".3gp"];
  const isDirectVideo = videoExts.some((ext) =>
    (url?.toLowerCase().split("?")[0] || "").endsWith(ext)
  );

  const isValidVideo = !!(youtubeId || vimeoUrl || isDirectVideo);
  const isValidUrl = (urlStr: string) => {
    if (!urlStr) return false;
    if (urlStr.startsWith("/") || urlStr.startsWith("./") || urlStr.startsWith("../")) return true;
    try {
      const urlObj = new URL(urlStr);
      // For external URLs, we want at least a protocol and something that looks like a domain/hostname
      return !!urlObj.protocol && !!urlObj.hostname && urlObj.hostname.includes(".");
    } catch {
      return false;
    }
  };

  const isPotentiallyValid = isValidUrl(url);

  // Error state for missing URL, invalid format, failed load, or type mismatch
  if (!url || !isPotentiallyValid || hasError || (type === "video" && !isValidVideo) || (type === "image" && isValidVideo)) {
    let errorTitle = "Media Error";
    let errorMessage = "Could not load the requested media.";
    let Icon = FileWarning;

    if (!url || !isPotentiallyValid) {
      errorTitle = `No ${type || 'media'} link`;
      errorMessage = `Please enter a valid ${type || 'media'} URL.`;
      Icon = type === "video" ? VideoIcon : ImageIcon;
    } else if (type === "video" && !isValidVideo) {
      errorTitle = "Invalid Video URL";
      errorMessage = "This does not look like a supported video link (YouTube, Vimeo, etc.).";
    } else if (type === "image" && isValidVideo) {
      errorTitle = "Type Mismatch";
      errorMessage = "This looks like a video link, but the dropdown is set to 'Image'.";
    }

    return (
      <div className={cn("bg-gray-50 flex flex-col items-center justify-center p-6 text-center border-2 border-dashed border-gray-200 rounded-xl", className)}>
         <div className={cn("flex flex-col items-center gap-3", !url ? "text-gray-400" : "text-red-500/70")}>
            <Icon className="w-10 h-10 stroke-[1.5] opacity-60" />
            <div className="flex flex-col gap-1">
              <p className="text-sm font-bold uppercase tracking-widest">{errorTitle}</p>
              <p className="text-xs text-gray-500 max-w-[280px] leading-relaxed">
                {errorMessage}
                {url && <><br />Check the URL or try changing the media type.</>}
              </p>
            </div>
          </div>
      </div>
    );
  }

  if (youtubeId) {
    return (
      <div className={cn("w-full h-full relative overflow-hidden", className)}>
        <YouTubeVideo videoUrl={url} className="w-full h-full" fill={fill} />
      </div>
    );
  }

  if (vimeoUrl) {
    return (
      <div className={cn("w-full h-full relative overflow-hidden", className)}>
        <div className={cn("relative w-full h-full", !fill && "aspect-video")}>
          <iframe
            src={vimeoUrl}
            className={cn("w-full h-full rounded-none", !fill && "absolute top-0 left-0")}
            frameBorder="0"
            allow="autoplay; fullscreen; picture-in-picture"
            allowFullScreen
            title={alt}
            onError={() => setHasError(true)}
          ></iframe>
        </div>
      </div>
    );
  }

  if (isDirectVideo) {
    return (
      <div className={cn("w-full h-full relative overflow-hidden", className)}>
        <video
          src={url}
          className="w-full h-full object-cover rounded-none"
          controls
          muted
          playsInline
          onError={() => setHasError(true)}
        />
      </div>
    );
  }

  return (
    <div className={cn("relative overflow-hidden", className, fill ? "w-full h-full" : "")}>
      <Image 
        src={url} 
        alt={alt} 
        className="object-cover"
        fill={fill}
        width={!fill ? width || 800*2 : undefined}
        height={!fill ? height || 450: undefined}
        priority={priority}
        unoptimized={true}
        onError={() => setHasError(true)}
      />
    </div>
  );
};

export default BlogMediaRenderer;
