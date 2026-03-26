import { useEffect, useRef, useState, useCallback } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

interface UsePageLeaveParams {
  isSessionActive: boolean; // Whether the session is currently active
  message?: string; // Custom warning message
  onConfirmLeave?: () => void; // Callback when user confirms leaving
  getConsumedTime?: () => number; // Function to get consumed time in milliseconds
}

interface UsePageLeaveReturn {
  showWarningModal: boolean;
  handleConfirmLeave: () => void;
  handleCancelLeave: () => void;
  consumedTimeMs: number; // Current consumed time in milliseconds
}

export function usePageLeave({
  isSessionActive,
  message = "You have an active exam session. Please end the session before leaving. Are you sure you want to leave?",
  onConfirmLeave,
  getConsumedTime,
}: UsePageLeaveParams): UsePageLeaveReturn {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const isSessionActiveRef = useRef(isSessionActive);
  const blockedFullUrlRef = useRef<string | null>(null); // Store full URL with query params
  const pendingNavigationRef = useRef<string | null>(null);
  const isCancelingRef = useRef(false); // Flag to prevent re-opening modal during cancel
  const isRefreshInterceptedRef = useRef(false); // Flag to track if refresh was intercepted for custom modal
  const isBlockingNavigationRef = useRef(false); // Flag to prevent route changes during blocking
  const [showWarningModal, setShowWarningModal] = useState(false);
  const [consumedTimeMs, setConsumedTimeMs] = useState(0); // Store consumed time when modal shows
  const getConsumedTimeRef = useRef(getConsumedTime); // Store getConsumedTime function in ref

  // Update ref when getConsumedTime changes
  useEffect(() => {
    getConsumedTimeRef.current = getConsumedTime || (() => 0);
  }, [getConsumedTime]);

  // Helper function to show modal and capture consumed time
  const showModalWithTime = useCallback(() => {
    const currentTime = getConsumedTimeRef.current
      ? getConsumedTimeRef.current()
      : 0;
    setConsumedTimeMs(currentTime);
    setShowWarningModal(true);
  }, []);

  // Keep ref updated synchronously
  useEffect(() => {
    const wasActive = isSessionActiveRef.current;
    isSessionActiveRef.current = isSessionActive;

    if (!isSessionActive) {
      // Session ended - immediately clear all blocks to allow navigation
      blockedFullUrlRef.current = null;
      pendingNavigationRef.current = null;
      isRefreshInterceptedRef.current = false;
      setShowWarningModal(false);

      // If we were previously active and now inactive, allow any pending navigation
      if (wasActive) {
        // Clear any blocked state immediately
        blockedFullUrlRef.current = null;
      }
    } else {
      // Set blocked full URL (pathname + query params) when session becomes active
      if (!blockedFullUrlRef.current) {
        const queryString = searchParams.toString();
        const fullUrl = queryString ? `${pathname}?${queryString}` : pathname;
        blockedFullUrlRef.current = fullUrl;

        // Push dummy states to history so we can intercept back button
        // This creates entries in history that we can intercept
        window.history.pushState(
          { preventBack: true, url: blockedFullUrlRef.current },
          "",
          blockedFullUrlRef.current
        );
        // Add another state entry for better back button interception
        window.history.pushState(
          { preventBack: true, url: blockedFullUrlRef.current },
          "",
          blockedFullUrlRef.current
        );
      }
    }
  }, [isSessionActive, pathname, searchParams]);

  // Handle confirm leave
  const handleConfirmLeave = useCallback(() => {
    setShowWarningModal(false);

    // Reset refresh interception flag
    isRefreshInterceptedRef.current = false;

    if (onConfirmLeave) {
      onConfirmLeave();
    }

    // Allow navigation to pending pathname
    if (pendingNavigationRef.current) {
      if (pendingNavigationRef.current === "back") {
        // User confirmed going back - allow it
        router.back();
      } else if (pendingNavigationRef.current === "refresh") {
        // User confirmed refresh - reload the page
        window.location.reload();
      } else {
        router.push(pendingNavigationRef.current);
      }
      pendingNavigationRef.current = null;
    }

    blockedFullUrlRef.current = null;
  }, [onConfirmLeave, router]);

  // Handle cancel leave
  const handleCancelLeave = useCallback(() => {
    // Set flag to prevent re-opening modal during cancel
    isCancelingRef.current = true;

    // Reset refresh interception flag - this prevents reload from happening
    isRefreshInterceptedRef.current = false;

    // Close modal immediately
    setShowWarningModal(false);

    // CRITICAL: Clear pending navigation - if it was a refresh, this prevents reload
    const wasRefresh = pendingNavigationRef.current === "refresh";
    pendingNavigationRef.current = null;

    // Revert to blocked full URL (preserving query params) if needed
    // Use setTimeout to ensure modal state updates first
    setTimeout(() => {
      if (blockedFullUrlRef.current) {
        const queryString = searchParams.toString();
        const currentFullUrl = queryString
          ? `${pathname}?${queryString}`
          : pathname;

        // Only revert if URLs don't match to avoid unnecessary navigation
        if (blockedFullUrlRef.current !== currentFullUrl) {
          router.replace(blockedFullUrlRef.current);
        }
      }

      // Reset cancel flag after navigation completes
      setTimeout(() => {
        isCancelingRef.current = false;

        // If it was a refresh attempt, ensure it's completely cancelled
        if (wasRefresh) {
          // Ensure refresh flag is cleared and reload won't happen
          isRefreshInterceptedRef.current = false;
        }
      }, 300);
    }, 0);
  }, [router, pathname, searchParams]);

  // Monitor pathname changes and block if session is active
  // This catches route changes that happen before popstate (like Next.js router navigation)
  useEffect(() => {
    if (!isSessionActive) {
      // Session not active - allow any pathname changes
      blockedFullUrlRef.current = null;
      return;
    }

    // Get current full URL with query params
    const queryString = searchParams.toString();
    const currentFullUrl = queryString
      ? `${pathname}?${queryString}`
      : pathname;

    // Initialize blocked full URL if not set
    if (!blockedFullUrlRef.current) {
      blockedFullUrlRef.current = currentFullUrl;
      return;
    }

    // Check if URL changed (unauthorized navigation detected)
    // Don't block if we're in the process of canceling, blocking navigation, or if modal is already shown
    if (
      blockedFullUrlRef.current &&
      blockedFullUrlRef.current !== currentFullUrl &&
      !showWarningModal &&
      !isCancelingRef.current &&
      !isBlockingNavigationRef.current // Don't interfere if we're already blocking
    ) {
      // URL changed while session is active - show warning modal
      // Determine if this was a back button navigation
      if (pendingNavigationRef.current === "back") {
        // This is a back button navigation - handle it
        pendingNavigationRef.current = "back";
      } else {
        // Regular navigation
        pendingNavigationRef.current = currentFullUrl;
      }

      // Set blocking flag
      isBlockingNavigationRef.current = true;

      // Capture consumed time and show modal
      const currentTime = getConsumedTimeRef.current
        ? getConsumedTimeRef.current()
        : 0;
      setConsumedTimeMs(currentTime);
      setShowWarningModal(true);

      // Immediately revert to blocked full URL to prevent navigation
      router.replace(blockedFullUrlRef.current);

      // Also push state to ensure browser history is in sync
      if (blockedFullUrlRef.current) {
        window.history.pushState(
          { preventBack: true, url: blockedFullUrlRef.current },
          "",
          blockedFullUrlRef.current
        );
        window.history.replaceState(
          { preventBack: true, url: blockedFullUrlRef.current },
          "",
          blockedFullUrlRef.current
        );
      }

      // Reset blocking flag after a short delay
      setTimeout(() => {
        isBlockingNavigationRef.current = false;
      }, 100);
    }
  }, [pathname, searchParams, isSessionActive, router, showWarningModal]);

  // Watch for refresh interception flag and show modal when refresh is attempted
  // This handles refresh button clicks that trigger beforeunload
  useEffect(() => {
    // Listen for custom event dispatched from beforeunload
    const handleRefreshIntercepted = () => {
      if (
        isSessionActiveRef.current &&
        blockedFullUrlRef.current &&
        !isCancelingRef.current &&
        !showWarningModal
      ) {
        // Capture consumed time when showing modal
        const currentTime = getConsumedTimeRef.current
          ? getConsumedTimeRef.current()
          : 0;
        setConsumedTimeMs(currentTime);
        setShowWarningModal(true);
      }
    };

    // Also check the flag very frequently to catch refresh attempts immediately
    const checkFlag = () => {
      if (
        isRefreshInterceptedRef.current &&
        !showWarningModal &&
        isSessionActiveRef.current &&
        blockedFullUrlRef.current &&
        !isCancelingRef.current
      ) {
        // Capture consumed time when showing modal
        const currentTime = getConsumedTimeRef.current
          ? getConsumedTimeRef.current()
          : 0;
        setConsumedTimeMs(currentTime);
        setShowWarningModal(true);
      }
    };

    window.addEventListener("refreshIntercepted", handleRefreshIntercepted);

    // Check immediately and very frequently to catch refresh quickly
    checkFlag();
    const intervalId = setInterval(checkFlag, 50); // Check every 50ms for faster response

    return () => {
      window.removeEventListener(
        "refreshIntercepted",
        handleRefreshIntercepted
      );
      clearInterval(intervalId);
    };
  }, [showWarningModal]);

  useEffect(() => {
    if (!isSessionActive) {
      return; // No need to block if session is not active
    }

    // Handle keyboard shortcuts for refresh (F5, Ctrl+R, Ctrl+Shift+R)
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        isSessionActiveRef.current &&
        blockedFullUrlRef.current &&
        !isCancelingRef.current
      ) {
        // Check for refresh shortcuts
        const isRefresh =
          e.key === "F5" ||
          (e.key === "r" && (e.ctrlKey || e.metaKey)) ||
          (e.key === "R" && (e.ctrlKey || e.metaKey) && e.shiftKey);

        if (isRefresh) {
          e.preventDefault();
          e.stopPropagation();
          e.stopImmediatePropagation();

          // Set flag to prevent beforeunload from showing native dialog
          isRefreshInterceptedRef.current = true;

          // Store that we're trying to refresh
          pendingNavigationRef.current = "refresh";

          // Capture consumed time and show warning modal immediately
          const currentTime = getConsumedTimeRef.current
            ? getConsumedTimeRef.current()
            : 0;
          setConsumedTimeMs(currentTime);
          setShowWarningModal(true);

          return false;
        }
      }
    };

    // Handle browser navigation (refresh button click, close tab, etc.)
    // Strategy: Show custom modal ONLY - completely prevent native dialog
    // NOTE: We cannot hide buttons on native dialog - it's not customizable
    // We prevent it by not setting returnValue and returning undefined
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (
        isSessionActiveRef.current &&
        blockedFullUrlRef.current &&
        !isCancelingRef.current
      ) {
        // If modal is already showing (from keyboard shortcut), prevent unload silently
        if (isRefreshInterceptedRef.current || showWarningModal) {
          // Modal already showing - prevent reload without triggering native dialog
          e.preventDefault();
          // Don't set returnValue - return undefined to prevent native dialog
          return undefined;
        }

        // Mark refresh as intercepted FIRST
        isRefreshInterceptedRef.current = true;
        pendingNavigationRef.current = "refresh";

        // Capture consumed time FIRST
        const currentTime = getConsumedTimeRef.current
          ? getConsumedTimeRef.current()
          : 0;
        setConsumedTimeMs(currentTime);

        // Show modal immediately - this triggers our custom modal
        // Use synchronous state update to ensure modal shows before page unloads
        setShowWarningModal(true);

        // Try to dispatch custom event immediately to trigger modal (for faster response)
        try {
          window.dispatchEvent(
            new CustomEvent("refreshIntercepted", { bubbles: true })
          );
        } catch (err) {
          // Fallback if event dispatch fails
        }

        // CRITICAL: Prevent reload completely - this prevents the page from reloading
        // The reload will only happen if user explicitly confirms in the custom modal
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();

        // Explicitly don't set returnValue - this prevents native dialog
        // Some browsers may still show minimal dialog, but this minimizes it
        // Returning undefined ensures the reload is prevented
        return undefined;
      }
    };

    // Intercept Next.js router methods
    const originalPush = router.push.bind(router);
    const originalReplace = router.replace.bind(router);
    const originalBack = router.back.bind(router);

    router.push = (...args: Parameters<typeof originalPush>) => {
      // Only block if session is actually active
      if (isSessionActiveRef.current) {
        const targetPath =
          typeof args[0] === "string"
            ? args[0]
            : (args[0] as any)?.pathname || "";
        if (
          targetPath &&
          targetPath !== pathname &&
          blockedFullUrlRef.current
        ) {
          pendingNavigationRef.current = targetPath;
          // Capture consumed time and show modal
          const currentTime = getConsumedTimeRef.current
            ? getConsumedTimeRef.current()
            : 0;
          setConsumedTimeMs(currentTime);
          setShowWarningModal(true);
          return Promise.resolve(false);
        }
      }
      // If session is not active, allow navigation
      return originalPush(...args);
    };

    router.replace = (...args: Parameters<typeof originalReplace>) => {
      // Only block if session is actually active
      if (isSessionActiveRef.current) {
        const targetPath =
          typeof args[0] === "string"
            ? args[0]
            : (args[0] as any)?.pathname || "";
        if (
          targetPath &&
          targetPath !== pathname &&
          blockedFullUrlRef.current
        ) {
          pendingNavigationRef.current = targetPath;
          // Capture consumed time and show modal
          const currentTime = getConsumedTimeRef.current
            ? getConsumedTimeRef.current()
            : 0;
          setConsumedTimeMs(currentTime);
          setShowWarningModal(true);
          return Promise.resolve(false);
        }
      }
      // If session is not active, allow navigation
      return originalReplace(...args);
    };

    router.back = () => {
      // Only block if session is actually active
      if (
        isSessionActiveRef.current &&
        blockedFullUrlRef.current &&
        !isCancelingRef.current
      ) {
        pendingNavigationRef.current = "back";
        // Capture consumed time and show modal
        const currentTime = getConsumedTimeRef.current
          ? getConsumedTimeRef.current()
          : 0;
        setConsumedTimeMs(currentTime);
        setShowWarningModal(true);
        return;
      }
      // If session is not active, allow navigation
      return originalBack();
    };

    // Handle link clicks (including Next.js Link components)
    const handleClick = (e: MouseEvent) => {
      if (!isSessionActiveRef.current) {
        return; // Allow navigation if session is ended
      }

      // Find the clicked link element
      let target = e.target as HTMLElement;
      let link: HTMLAnchorElement | null = null;

      // Traverse up the DOM tree to find the link
      let depth = 0;
      while (target && !link && depth < 10) {
        if (target.tagName === "A") {
          link = target as HTMLAnchorElement;
          break;
        }
        target = target.parentElement as HTMLElement;
        depth++;
      }

      if (!link) {
        return; // Not a link click
      }

      // Check if it's an external link or has target="_blank"
      if (
        link.target === "_blank" ||
        link.href.startsWith("mailto:") ||
        link.href.startsWith("tel:") ||
        link.hasAttribute("download")
      ) {
        return; // Allow external links and downloads
      }

      // Check if it's an internal navigation
      const href = link.getAttribute("href");
      if (!href) {
        return;
      }

      try {
        const linkUrl = new URL(href, window.location.href);
        const currentUrl = window.location;

        // Same origin check and different pathname
        if (
          linkUrl.origin === currentUrl.origin &&
          linkUrl.pathname !== currentUrl.pathname
        ) {
          // Internal navigation - show warning modal
          e.preventDefault();
          e.stopPropagation();
          e.stopImmediatePropagation();

          pendingNavigationRef.current = linkUrl.pathname;
          // Capture consumed time and show modal
          const currentTime = getConsumedTimeRef.current
            ? getConsumedTimeRef.current()
            : 0;
          setConsumedTimeMs(currentTime);
          setShowWarningModal(true);
          return false;
        }
      } catch (error) {
        // Relative path - might be Next.js Link
        if (href.startsWith("/") && href !== pathname) {
          e.preventDefault();
          e.stopPropagation();
          e.stopImmediatePropagation();

          pendingNavigationRef.current = href;
          // Capture consumed time and show modal
          const currentTime = getConsumedTimeRef.current
            ? getConsumedTimeRef.current()
            : 0;
          setConsumedTimeMs(currentTime);
          setShowWarningModal(true);
          return false;
        }
      }
    };

    // Handle popstate (browser back/forward button)
    const handlePopState = (e: PopStateEvent) => {
      if (
        isSessionActiveRef.current &&
        blockedFullUrlRef.current &&
        !isCancelingRef.current
      ) {
        // Set blocking flag immediately
        isBlockingNavigationRef.current = true;

        // CRITICAL: Store that we're trying to go back FIRST
        pendingNavigationRef.current = "back";

        // Capture consumed time and show warning modal FIRST - before reverting URL
        const currentTime = getConsumedTimeRef.current
          ? getConsumedTimeRef.current()
          : 0;
        setConsumedTimeMs(currentTime);
        setShowWarningModal(true);

        // CRITICAL: Immediately prevent navigation by synchronously reverting URL
        // We must do this to prevent route change
        const blockedUrl = blockedFullUrlRef.current;

        // Immediately push state back to prevent URL change - MUST be synchronous
        window.history.pushState(
          { preventBack: true, url: blockedUrl },
          "",
          blockedUrl
        );

        // Also replace state to ensure we stay on blocked URL
        window.history.replaceState(
          { preventBack: true, url: blockedUrl },
          "",
          blockedUrl
        );

        // Force Next.js router to stay on current page immediately
        router.replace(blockedUrl, { scroll: false });

        // Reset blocking flag after a delay
        setTimeout(() => {
          isBlockingNavigationRef.current = false;
        }, 100);
      }
    };

    // Add event listeners
    window.addEventListener("beforeunload", handleBeforeUnload);
    window.addEventListener("popstate", handlePopState, true); // Use capture phase to intercept early
    window.addEventListener("keydown", handleKeyDown, true); // Intercept refresh shortcuts
    document.addEventListener("click", handleClick, true); // Use capture phase to intercept early

    // Cleanup
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
      window.removeEventListener("popstate", handlePopState, true); // Remove with capture phase
      window.removeEventListener("keydown", handleKeyDown, true);
      document.removeEventListener("click", handleClick, true);

      // Restore original methods
      router.push = originalPush;
      router.replace = originalReplace;
      router.back = originalBack;
    };
  }, [isSessionActive, message, router, pathname, searchParams]);

  return {
    showWarningModal,
    handleConfirmLeave,
    handleCancelLeave,
    consumedTimeMs, // Return consumed time for display in modal
  };
}
