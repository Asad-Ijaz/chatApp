/**
 * Generic scroll utility function for navigating to sections on any route
 * Handles both route changes and scrolling to target elements
 */

export interface ScrollToSectionOptions {
  /**
   * The target route (e.g., "/" for home page)
   */
  route?: string;
  /**
   * The element ID to scroll to (without the #)
   */
  sectionId: string;
  /**
   * Scroll behavior (default: "smooth")
   */
  behavior?: ScrollBehavior;
  /**
   * Block alignment (default: "start")
   */
  block?: ScrollLogicalPosition;
  /**
   * Inline alignment (default: "nearest")
   */
  inline?: ScrollLogicalPosition;
  /**
   * Maximum number of attempts to find the element (default: 30)
   */
  maxAttempts?: number;
  /**
   * Delay between attempts in milliseconds (default: 100)
   */
  attemptDelay?: number;
  /**
   * Offset from top in pixels (for fixed headers, default: 0)
   */
  offsetTop?: number;
}

/**
 * Scrolls to a section on the current page
 * @param sectionId - The ID of the element to scroll to (without #)
 * @param options - Scroll options
 * @returns Promise that resolves when scroll is complete
 */
export const scrollToSection = (
  sectionId: string,
  options: Omit<ScrollToSectionOptions, "sectionId" | "route"> = {}
): Promise<boolean> => {
  const {
    behavior = "smooth",
    block = "start",
    inline = "nearest",
    maxAttempts = 30,
    attemptDelay = 100,
    offsetTop = 0,
  } = options;

  return new Promise((resolve) => {
    const element = document.getElementById(sectionId);
    if (element) {
      if (offsetTop > 0) {
        const elementPosition = element.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - offsetTop;
        window.scrollTo({
          top: offsetPosition,
          behavior,
        });
      } else {
        element.scrollIntoView({ behavior, block, inline });
      }
      resolve(true);
      return;
    }

    // If element not available, poll until it's found
    let attempts = 0;
    const intervalId = setInterval(() => {
      attempts++;
      const foundElement = document.getElementById(sectionId);
      if (foundElement) {
        clearInterval(intervalId);
        if (offsetTop > 0) {
          const elementPosition = foundElement.getBoundingClientRect().top;
          const offsetPosition =
            elementPosition + window.pageYOffset - offsetTop;
          window.scrollTo({
            top: offsetPosition,
            behavior,
          });
        } else {
          foundElement.scrollIntoView({ behavior, block, inline });
        }
        resolve(true);
      } else if (attempts >= maxAttempts) {
        clearInterval(intervalId);
        resolve(false);
      }
    }, attemptDelay);
  });
};

/**
 * Navigates to a route and scrolls to a section
 * Works with Next.js router
 * @param router - Next.js router instance
 * @param options - Navigation and scroll options
 */
export const navigateAndScrollToSection = async (
  router: any,
  options: ScrollToSectionOptions
): Promise<void> => {
  const {
    route = "/",
    sectionId,
    behavior = "smooth",
    block = "start",
    inline = "nearest",
    maxAttempts = 30,
    attemptDelay = 100,
    offsetTop = 0,
  } = options;

  const currentPath = window.location.pathname;
  const currentHash = window.location.hash.slice(1); // Remove #

  // If already on the target route
  if (currentPath === route) {
    // If hash matches, just scroll
    if (currentHash === sectionId) {
      await scrollToSection(sectionId, {
        behavior,
        block,
        inline,
        maxAttempts,
        attemptDelay,
        offsetTop,
      });
      return;
    }

    // Navigate with hash and scroll
    router.push(`${route}#${sectionId}`);
    // Wait a bit for route update, then scroll
    setTimeout(async () => {
      await scrollToSection(sectionId, {
        behavior,
        block,
        inline,
        maxAttempts,
        attemptDelay,
        offsetTop,
      });
    }, 100);
    return;
  }

  // Navigate to route with hash
  router.push(`${route}#${sectionId}`);

  // Wait for navigation, then scroll
  // Use a longer delay for route changes
  setTimeout(async () => {
    await scrollToSection(sectionId, {
      behavior,
      block,
      inline,
      maxAttempts: maxAttempts * 2, // More attempts for route changes
      attemptDelay,
      offsetTop,
    });
  }, 300);
};

/**
 * Handles hash-based scrolling on page load or hash change
 * Should be called in a useEffect on the target page
 * @param sectionId - The section ID to scroll to when hash matches
 * @param options - Scroll options
 */
export const useHashScroll = (
  sectionId: string,
  options: Omit<ScrollToSectionOptions, "sectionId" | "route"> = {}
) => {
  const {
    behavior = "smooth",
    block = "start",
    inline = "nearest",
    maxAttempts = 30,
    attemptDelay = 100,
    offsetTop = 0,
  } = options;

  // Check if hash matches on mount
  if (typeof window !== "undefined") {
    const hash = window.location.hash.slice(1);
    if (hash === sectionId) {
      // Try scrolling immediately
      scrollToSection(sectionId, {
        behavior,
        block,
        inline,
        maxAttempts,
        attemptDelay,
        offsetTop,
      });

      // Also listen for hash changes
      const handleHashChange = () => {
        if (window.location.hash.slice(1) === sectionId) {
          setTimeout(() => {
            scrollToSection(sectionId, {
              behavior,
              block,
              inline,
              maxAttempts,
              attemptDelay,
              offsetTop,
            });
          }, 100);
        }
      };

      window.addEventListener("hashchange", handleHashChange);
      return () => window.removeEventListener("hashchange", handleHashChange);
    }
  }
};

