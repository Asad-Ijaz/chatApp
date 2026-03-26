"use client";

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
  useEffect,
  useRef,
} from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useRouter } from "nextjs-toploader/app";
import { CallBackProps, STATUS, EVENTS, ACTIONS } from "react-joyride";
import {
  TOUR_STEPS,
  AppTourStep,
  getStepsForRoute,
  getNextTourRoute,
  getPrevTourRoute,
  getRouteLabel,
} from "../data/tourSteps";
import CustomTooltip from "../components/shared/tour/CustomTooltip";

// Dynamically import Joyride to avoid SSR issues
const Joyride = dynamic(() => import("react-joyride"), { ssr: false });

const TOUR_STORAGE_KEY = "app_tour_global_step";
const TOUR_ACTIVE_KEY = "app_tour_active";
const TOUR_COMPLETED_KEY = "app_tour_completed";

interface AppTourContextType {
  startTour: () => void;
  stopTour: () => void;
  resetTour: () => void;
  isTourRunning: boolean;
  isTourCompleted: boolean;
  currentGlobalStep: number;
}

const AppTourContext = createContext<AppTourContextType | null>(null);

export const useAppTour = (): AppTourContextType => {
  const context = useContext(AppTourContext);
  if (!context) {
    return {
      startTour: () => {},
      stopTour: () => {},
      resetTour: () => {},
      isTourRunning: false,
      isTourCompleted: false,
      currentGlobalStep: 0,
    };
  }
  return context;
};

export const AppTourProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const pathname = usePathname();
  const router = useRouter();
  const [isTourRunning, setIsTourRunning] = useState(false);
  const [currentGlobalStep, setCurrentGlobalStep] = useState(0);
  const [isTourCompleted, setIsTourCompleted] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const navigatingRef = useRef(false);

  // Initialize from localStorage
  useEffect(() => {
    if (typeof window === "undefined") return;
    const completed = localStorage.getItem(TOUR_COMPLETED_KEY) === "true";
    setIsTourCompleted(completed);

    const storedStep = localStorage.getItem(TOUR_STORAGE_KEY);
    const isActive = localStorage.getItem(TOUR_ACTIVE_KEY) === "true";

    if (isActive && storedStep) {
      const stepNum = parseInt(storedStep, 10);
      setCurrentGlobalStep(stepNum);
      // Check if we navigated to the correct route for this step
      const targetStep = TOUR_STEPS[stepNum];
      if (targetStep && pathname === targetStep.route) {
        navigatingRef.current = false;
        setIsTourRunning(true);
      } else if (targetStep && pathname !== targetStep.route) {
        // We're on the wrong route, wait for navigation
        navigatingRef.current = true;
      }
    }
    setIsReady(true);
  }, [pathname]);

  // When pathname changes, check if we need to resume the tour
  useEffect(() => {
    if (!isReady) return;
    if (typeof window === "undefined") return;

    const isActive = localStorage.getItem(TOUR_ACTIVE_KEY) === "true";
    const storedStep = localStorage.getItem(TOUR_STORAGE_KEY);

    if (isActive && storedStep && navigatingRef.current) {
      const stepNum = parseInt(storedStep, 10);
      const targetStep = TOUR_STEPS[stepNum];

      if (targetStep && pathname === targetStep.route) {
        navigatingRef.current = false;
        setCurrentGlobalStep(stepNum);
        // Small delay to let the page render before starting tour
        setTimeout(() => {
          setIsTourRunning(true);
        }, 800);
      }
    }
  }, [pathname, isReady]);

  // Get steps for the current route
  const currentRouteSteps = useMemo(() => {
    if (!pathname) return [];
    return getStepsForRoute(pathname);
  }, [pathname]);

  // Compute the local step index within the current page
  const localStepIndex = useMemo(() => {
    if (!pathname || currentRouteSteps.length === 0) return 0;

    // Find where the current route's steps start in the global array
    const firstStepOfRoute = TOUR_STEPS.findIndex(
      (s: AppTourStep) => s.route === pathname,
    );
    if (firstStepOfRoute === -1) return 0;

    const localIdx = currentGlobalStep - firstStepOfRoute;
    return Math.max(0, Math.min(localIdx, currentRouteSteps.length - 1));
  }, [currentGlobalStep, pathname, currentRouteSteps]);

  // Check if this is the last step on the current page
  const isLastStepOnPage = useMemo(() => {
    return localStepIndex === currentRouteSteps.length - 1;
  }, [localStepIndex, currentRouteSteps]);

  // Check if this is the first step on the current page
  const isFirstStepOnPage = useMemo(() => {
    return localStepIndex === 0;
  }, [localStepIndex]);

  // Check if this is the last step overall
  const isLastStepOverall = useMemo(() => {
    return currentGlobalStep === TOUR_STEPS.length - 1;
  }, [currentGlobalStep]);

  // Get next route info
  const nextRouteName = useMemo(() => {
    if (!pathname) return null;
    const nextRoute = getNextTourRoute(pathname);
    return nextRoute ? getRouteLabel(nextRoute) : null;
  }, [pathname]);

  // Get prev route info
  const prevRouteName = useMemo(() => {
    if (!pathname) return null;
    const prevRoute = getPrevTourRoute(pathname);
    return prevRoute ? getRouteLabel(prevRoute) : null;
  }, [pathname]);

  const persistState = useCallback((step: number, active: boolean) => {
    if (typeof window === "undefined") return;
    localStorage.setItem(TOUR_STORAGE_KEY, String(step));
    localStorage.setItem(TOUR_ACTIVE_KEY, String(active));
  }, []);

  const startTour = useCallback(() => {
    setCurrentGlobalStep(0);
    setIsTourCompleted(false);
    persistState(0, true);
    if (typeof window !== "undefined") {
      localStorage.removeItem(TOUR_COMPLETED_KEY);
    }

    // If we're not on the dashboard, navigate there first
    if (pathname !== "/dashboard") {
      navigatingRef.current = true;
      router.push("/dashboard");
    } else {
      setIsTourRunning(true);
    }
  }, [pathname, router, persistState]);

  const stopTour = useCallback(() => {
    setIsTourRunning(false);
    navigatingRef.current = false;
    if (typeof window !== "undefined") {
      localStorage.removeItem(TOUR_STORAGE_KEY);
      localStorage.removeItem(TOUR_ACTIVE_KEY);
    }
  }, []);

  const completeTour = useCallback(() => {
    setIsTourRunning(false);
    setIsTourCompleted(true);
    navigatingRef.current = false;
    if (typeof window !== "undefined") {
      localStorage.setItem(TOUR_COMPLETED_KEY, "true");
      localStorage.removeItem(TOUR_STORAGE_KEY);
      localStorage.removeItem(TOUR_ACTIVE_KEY);
    }
  }, []);

  const resetTour = useCallback(() => {
    setIsTourRunning(false);
    setCurrentGlobalStep(0);
    setIsTourCompleted(false);
    navigatingRef.current = false;
    if (typeof window !== "undefined") {
      localStorage.removeItem(TOUR_STORAGE_KEY);
      localStorage.removeItem(TOUR_ACTIVE_KEY);
      localStorage.removeItem(TOUR_COMPLETED_KEY);
    }
  }, []);

  // Navigate to the next route in the tour
  const handleNavigateToNextRoute = useCallback(() => {
    if (!pathname) return;
    const nextRoute = getNextTourRoute(pathname);
    if (!nextRoute) return;

    // Find the first step of the next route
    const nextRouteFirstStep = TOUR_STEPS.findIndex(
      (s: AppTourStep) => s.route === nextRoute,
    );
    if (nextRouteFirstStep === -1) return;

    setIsTourRunning(false);
    setCurrentGlobalStep(nextRouteFirstStep);
    persistState(nextRouteFirstStep, true);
    navigatingRef.current = true;
    router.push(nextRoute);
  }, [pathname, router, persistState]);

  // Navigate to the previous route in the tour
  const handleNavigateToPrevRoute = useCallback(() => {
    if (!pathname) return;
    const prevRoute = getPrevTourRoute(pathname);
    if (!prevRoute) return;

    // Find the last step of the previous route
    const prevRouteSteps = TOUR_STEPS.filter(
      (s: AppTourStep) => s.route === prevRoute,
    );
    const prevRouteFirstStep = TOUR_STEPS.findIndex(
      (s: AppTourStep) => s.route === prevRoute,
    );
    if (prevRouteFirstStep === -1) return;

    const lastStepIdx = prevRouteFirstStep + prevRouteSteps.length - 1;

    setIsTourRunning(false);
    setCurrentGlobalStep(lastStepIdx);
    persistState(lastStepIdx, true);
    navigatingRef.current = true;
    router.push(prevRoute);
  }, [pathname, router, persistState]);

  // Joyride callback handler
  const handleJoyrideCallback = useCallback(
    (data: CallBackProps) => {
      const { status, action, type, index } = data;

      // Handle skip
      if (action === ACTIONS.SKIP) {
        stopTour();
        return;
      }

      // Handle close
      if (action === ACTIONS.CLOSE) {
        stopTour();
        return;
      }

      // Handle step changes
      if (type === EVENTS.STEP_AFTER) {
        if (!pathname) return;

        const firstStepOfRoute = TOUR_STEPS.findIndex(
          (s: AppTourStep) => s.route === pathname,
        );

        if (action === ACTIONS.NEXT) {
          const nextLocalIdx = index + 1;

          if (nextLocalIdx >= currentRouteSteps.length) {
            // We've finished steps on this page
            // This case is handled by the navigate button in tooltip
            return;
          }

          const newGlobalStep = firstStepOfRoute + nextLocalIdx;
          setCurrentGlobalStep(newGlobalStep);
          persistState(newGlobalStep, true);
        } else if (action === ACTIONS.PREV) {
          const prevLocalIdx = index - 1;

          if (prevLocalIdx < 0) {
            // We're at the first step of this page, go to previous route
            // This case is handled by the navigate button in tooltip
            return;
          }

          const newGlobalStep = firstStepOfRoute + prevLocalIdx;
          setCurrentGlobalStep(newGlobalStep);
          persistState(newGlobalStep, true);
        }
      }

      // Handle tour completion
      if (status === STATUS.FINISHED) {
        if (isLastStepOverall) {
          completeTour();
        }
      }
    },
    [
      pathname,
      currentRouteSteps,
      isLastStepOverall,
      stopTour,
      completeTour,
      persistState,
    ],
  );

  const contextValue = useMemo(
    () => ({
      startTour,
      stopTour,
      resetTour,
      isTourRunning,
      isTourCompleted,
      currentGlobalStep,
    }),
    [
      startTour,
      stopTour,
      resetTour,
      isTourRunning,
      isTourCompleted,
      currentGlobalStep,
    ],
  );

  return (
    <AppTourContext.Provider value={contextValue}>
      {children}
      {isReady && currentRouteSteps.length > 0 && (
        <Joyride
          steps={currentRouteSteps}
          stepIndex={localStepIndex}
          run={isTourRunning}
          continuous={true}
          showSkipButton={true}
          showProgress={false}
          disableOverlayClose={true}
          disableCloseOnEsc={false}
          spotlightClicks={false}
          callback={handleJoyrideCallback}
          tooltipComponent={(props) => (
            <CustomTooltip
              {...props}
              nextRouteName={nextRouteName}
              onNavigateToRoute={handleNavigateToNextRoute}
              isLastStepOnPage={isLastStepOnPage}
              isLastStepOverall={isLastStepOverall}
              isFirstStepOnPage={isFirstStepOnPage}
              prevRouteName={prevRouteName}
              onNavigateToPrevRoute={handleNavigateToPrevRoute}
            />
          )}
          styles={{
            options: {
              zIndex: 10000,
              arrowColor: "#FBF4E6",
            },
            overlay: {
              backgroundColor: "rgba(0, 0, 0, 0.45)",
            },
            spotlight: {
              borderRadius: "12px",
            },
          }}
          floaterProps={{
            disableAnimation: false,
          }}
          locale={{
            back: "Back",
            close: "Close",
            last: "Finish",
            next: "Next",
            skip: "Skip Tour",
          }}
        />
      )}
    </AppTourContext.Provider>
  );
};
