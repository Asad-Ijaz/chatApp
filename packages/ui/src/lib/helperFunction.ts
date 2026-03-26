"use client";
import { useSearchParams, useRouter, usePathname } from "next/navigation";

interface QueryObject {
  [key: string]: string;
}

interface NavigationItem {
  type: string;
  [key: string]: any;
}

export const useQueryParams = () => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const handleUpdateQueryParam = (obj: QueryObject) => {
    if (typeof obj === "object" && !Array.isArray(obj)) {
      const params = new URLSearchParams(searchParams?.toString() || "");
      for (const key in obj) {
        if (obj[key]) {
          params.set(key, obj[key]);
        }
      }
      const newUrl = `${pathname}?${params.toString()}`;
      // Use router.replace with scroll: false to prevent scroll to top
      router.replace(newUrl, { scroll: false });
    } else {
      alert("you can pass only object in update params");
    }
  };

  const handleDeleteParams = (arr: string[]) => {
    if (Array.isArray(arr)) {
      const params = new URLSearchParams(searchParams?.toString() || "");
      arr.forEach((x) => params.delete(x));
      const newUrl = `${pathname}?${params.toString()}`;
      // Use router.replace with scroll: false to prevent scroll to top
      router.replace(newUrl, { scroll: false });
    } else {
      alert("array of params required to delete.");
    }
  };

  const matchQuery = (navigation_: NavigationItem[], query: string) => {
    return query && navigation_.findIndex((n) => n.type === query) >= 0;
  };

  return {
    params: searchParams,
    updateParams: handleUpdateQueryParam,
    matchQuery: matchQuery,
    deleteParams: handleDeleteParams,
  };
};

import { useState, useEffect } from "react";

interface WindowSize {
  width: number;
  height: number;
}

export const useWindowResize = (): WindowSize => {
  const [windowSize, setWindowSize] = useState<WindowSize>({
    width: typeof window !== "undefined" ? window.innerWidth : 1280,
    height: typeof window !== "undefined" ? window.innerHeight : 720,
  });

  useEffect(() => {
    // Only run on client side
    if (typeof window === "undefined") return;

    const handleResize = () => {
      setWindowSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    // Set initial size
    handleResize();

    // Add event listener for window resize
    window.addEventListener("resize", handleResize);

    // Clean up the event listener on component unmount
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return windowSize;
};

export const useScrollThreshold = (threshold: number = 108) => {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window?.scrollY || 0;
      setIsScrolled(scrollPosition >= threshold);
    };

    if (typeof window !== "undefined") {
      window.addEventListener("scroll", handleScroll);
      return () => window.removeEventListener("scroll", handleScroll);
    }
  }, [threshold]);

  return isScrolled;
};

export const getStrengthColor = (strength: number) => {
  switch (strength) {
    case 0:
      return "";
    case 1:
      return "bg-[#FF6666]";
    case 2:
      return "bg-[#FFA620]";
    default:
      return "bg-accent3";
  }
};
export const calculatePasswordStrength = (password: string) => {
  let strength = 0;
  if (password?.length >= 8) strength++;
  if (password?.match(/[A-Z]/)) strength++;
  if (password?.match(/[0-9]/)) strength++;
  if (password?.match(/[^a-zA-Z0-9]/)) strength++;
  if (password?.length >= 12) strength++;
  return strength;
};

export const getStrengthText = (strength: number) => {
  switch (strength) {
    case 0:
      return { text: "", color: "" };
    case 1:
      return { text: "Weak", color: "text-[#FF6666]" };
    case 2:
      return { text: "Medium", color: "text-[#FFA620]" };
    default:
      return { text: "Strong", color: "text-accent3" };
  }
};

// Helper function to capitalize first letter
export const capitalize = (str: string): string => {
  if (!str) return str;
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

export const formatDate = (
  date: string | Date | number | null | undefined,
  variant: "short" | "long" = "long"
): string => {
  if (!date) return "";

  const dateObj =
    typeof date === "string" || typeof date === "number"
      ? new Date(date)
      : date;

  if (isNaN(dateObj.getTime())) return "";

  if (variant === "short") {
    // Format: "DD/MM/YYYY" (en-GB format)
    return dateObj.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  }

  // Format: "2 Oct, 2025" (long format)
  const day = dateObj.getDate();
  const monthNames = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const month = monthNames[dateObj.getMonth()];
  const year = dateObj.getFullYear();

  return `${day} ${month}, ${year}`;
};

// Convert HTML string to a cleaned plain-text version (for tooltips, etc.)
export const getPlainTextFromHtml = (html?: string): string => {
  if (!html) return "";
  return html
    .replace(/<[^>]+>/g, " ") // remove all HTML tags like <p>, <ul>, <span>, <b>, etc.
    .replace(/&nbsp;/g, " ") // decode common non-breaking spaces
    .replace(/\s+/g, " ") // collapse multiple whitespace characters
    .trim();
};

// Validate if a URL is a valid image URL (for mediaForQuestion and mediaForAnswer)
export const isValidImageUrl = (url: string): boolean => {
  if (!url || typeof url !== "string") return false;

  const trimmedUrl = url.trim();
  if (!trimmedUrl || trimmedUrl === "") return false;

  // Check if it's a relative path (starts with /)
  if (trimmedUrl.startsWith("/")) {
    return true;
  }

  // Check if it's an external URL (starts with http:// or https://)
  if (trimmedUrl.startsWith("http://") || trimmedUrl.startsWith("https://")) {
    try {
      // Try to construct URL object to validate
      new URL(trimmedUrl);
      return true;
    } catch {
      return false;
    }
  }

  // If it doesn't match any valid pattern, it's invalid
  return false;
};
// export const normalizeQuillHtml = (html = "") => {

//   return html
//     // convert newlines to <br />
//     .replace(/\n/g, "<br />")
//     // convert empty paragraphs to <br />
//     .replace(/<p>(\s|&nbsp;)*<\/p>/g, "<br />");
// };
 export const normalizeQuillHtml = (html = "") => {
  return html
    // convert &nbsp; to normal space so text can wrap
    .replace(/&nbsp;/g, " ")

    // convert newlines to <br />
    .replace(/\n/g, "<br />")

    // convert empty paragraphs to <br />
    .replace(/<p>(\s|&nbsp;)*<\/p>/g, "<br />");
};
// const normalizeQuillHtml = (html = "") => {
//   return html
//     // convert newlines to <br />
//     .replace(/\n/g, "<br />")
//     // convert empty paragraphs to <br />
//     .replace(/<p>(\s|&nbsp;)*<\/p>/g, "<br />");
// };
