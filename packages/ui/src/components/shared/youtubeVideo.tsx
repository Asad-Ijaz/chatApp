import React, { useMemo } from "react";

interface YouTubeVideoProps {
  videoUrl: string;
  title?: string;
  className?: string;
  fill?: boolean;
}

/**
 * Extracts YouTube video ID from various URL formats
 * Supports:
 * - https://www.youtube.com/watch?v=VIDEO_ID
 * - https://youtu.be/VIDEO_ID
 * - https://www.youtube.com/embed/VIDEO_ID
 * - https://youtube.com/watch?v=VIDEO_ID
 */
export const extractVideoId = (url: string): string | null => {
  if (!url) return null;

  // Remove any trailing slashes or whitespace
  const cleanUrl = url.trim();

  // Match various YouTube URL patterns
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
    /^([a-zA-Z0-9_-]{11})$/,
  ];

  for (const pattern of patterns) {
    const match = cleanUrl.match(pattern);
    if (match && match[1]) {
      return match[1];
    }
  }

  return null;
};

const YouTubeVideo: React.FC<YouTubeVideoProps> = ({
  videoUrl,
  title = "YouTube video player",
  className = "",
  fill = false,
}) => {
  const videoId = useMemo(() => extractVideoId(videoUrl), [videoUrl]);

  if (!videoId) {
    return null;
  }

  const embedUrl = `https://www.youtube.com/embed/${videoId}`;

  if (fill) {
    return (
      <div className={`w-full h-full ${className}`}>
        <iframe
          className="w-full h-full "
          src={embedUrl}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          loading="lazy"
        />
      </div>
    );
  }

  return (
    <div className={`w-full   ${className}`}>
      <div className="relative w-full" style={{ paddingBottom: "56.25%" }}>
        <iframe
          className="absolute top-0 left-0 w-full h-full rounded-[20px]"
          src={embedUrl}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          loading="lazy"
        />
      </div>
    </div>
  );
};

export default YouTubeVideo;
