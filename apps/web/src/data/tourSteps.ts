import { Step } from "react-joyride";

/**
 * AppTourStep extends Joyride Step with route information
 * to support cross-page navigation.
 */
export interface AppTourStep extends Step {
  route: string;
  routeLabel?: string; // Display name for the route (e.g. "Flashcards")
}

/**
 * Global registry of all tour steps across the application.
 * Steps are ordered in the sequence they should appear.
 */
export const TOUR_STEPS: AppTourStep[] = [
  // --- DASHBOARD STEPS (Keeping these as is per user request) ---
  {
    target: '[data-tour-id="sidebar-nav"]',
    title: "Navigation Sidebar",
    content:
      "This is your main navigation. Access all modules like Flashcards, Tumours, and Exams from here.",
    route: "/dashboard",
    routeLabel: "Dashboard",
    placement: "right",
  },
  {
    target: '[data-tour-id="dashboard-navbar"]',
    title: "Global Search & Profile",
    content:
      "Use the top bar to search throughout the app and manage your profile or subscription.",
    route: "/dashboard",
    routeLabel: "Dashboard",
    placement: "bottom",
  },
  {
    target: '[data-tour-id="dashboard-stat-cards"]',
    title: "Your Progress At-a-Glance",
    content:
      "View your overall performance, including questions answered and correct/incorrect counts.",
    route: "/dashboard",
    routeLabel: "Dashboard",
    placement: "bottom",
  },
  {
    target: '[data-tour-id="dashboard-reset-btn"]',
    title: "Reset Progress",
    content:
      "If you want to start fresh, you can reset your dashboard statistics anytime here.",
    route: "/dashboard",
    routeLabel: "Dashboard",
    placement: "bottom",
  },
  {
    target: '[data-tour-id="dashboard-learn-section"]',
    title: "Learning Modes",
    content:
      "Jump straight into different learning modes: Flashcards, Tumour Mode, Test Mode, or Exam Mode.",
    route: "/dashboard",
    routeLabel: "Dashboard",
    placement: "top",
  },
  {
    target: '[data-tour-id="dashboard-ongoing-tests"]',
    title: "Ongoing Tests",
    content:
      "Resume any tests you haven't finished yet right from your dashboard.",
    route: "/dashboard",
    routeLabel: "Dashboard",
    placement: "top",
  },
  {
    target: '[data-tour-id="dashboard-ongoing-exams"]',
    title: "Ongoing Exams",
    content: "Quickly access and continue your ongoing simulated exams.",
    route: "/dashboard",
    routeLabel: "Dashboard",
    placement: "top",
  },

  // --- FLASHCARDS (Consolidated) ---
  {
    target: "body",
    title: "Flashcard Library",
    content:
      "Explore topics for quick review sessions. You can search cards, sort them by difficulty, and start random sessions to test your knowledge on any oncological topic.",
    route: "/flash-cards",
    routeLabel: "Flashcards",
    placement: "center",
    styles: {
      spotlight: {
        display: "none",
      },
      overlay: {
        position: "fixed",
      },
    },
  },

  // --- TUMOURS (Consolidated) ---
  {
    target: "body",
    title: "Tumour Mode",
    content:
      "Deep dive into oncology topics by tumour site. Search through specific folders, sort results, or pick a random topic to master every category.",
    route: "/tumours",
    routeLabel: "Tumours",
    placement: "center",
    styles: {
      spotlight: {
        display: "none",
      },
      overlay: {
        position: "fixed",
      },
    },
  },

  // --- TESTS (Consolidated) ---
  {
    target: "body",
    title: "Customized Tests",
    content:
      "Create tailored practice tests. Filter your saved tests, search for specific sessions, or build a new test from scratch to focus on your weak areas.",
    route: "/tests",
    routeLabel: "Tests",
    placement: "center",
    styles: {
      spotlight: {
        display: "none",
      },
      overlay: {
        position: "fixed",
      },
    },
  },

  // --- EXAMS (Consolidated) ---
  {
    target: "body",
    title: "Exam Simulations",
    content:
      "Challenge yourself with timed exam sessions. Keep track of all your practice exams, search past results, and prepare for high-stakes oncology certifications.",
    route: "/exams",
    routeLabel: "Exams",
    placement: "center",
    styles: {
      spotlight: {
        display: "none",
      },
      overlay: {
        position: "fixed",
      },
    },
  },

  // --- MY PROFILE (Consolidated) ---
  {
    target: "body",
    title: "Profile & Settings",
    content:
      "Manage your personal information, institutional details, and active subscriptions. You can view your current plan details and billing information here.",
    route: "/my-profile",
    routeLabel: "My Profile",
    placement: "center",
    styles: {
      spotlight: {
        display: "none",
      },
      overlay: {
        position: "fixed",
      },
    },
  },
];

/**
 * Route order for the "Next Page" tour flow.
 */
export const TOUR_ROUTE_ORDER = [
  "/dashboard",
  "/flash-cards",
  "/tumours",
  "/tests",
  "/exams",
  "/my-profile",
];

/**
 * Helper to get steps for a specific route.
 */
export function getStepsForRoute(route: string): AppTourStep[] {
  return TOUR_STEPS.filter((step) => step.route === route);
}

/**
 * Helper to find the next route in the tour sequence.
 */
export function getNextTourRoute(currentRoute: string): string | null {
  const currentIndex = TOUR_ROUTE_ORDER.indexOf(currentRoute);
  if (currentIndex !== -1 && currentIndex < TOUR_ROUTE_ORDER.length - 1) {
    return TOUR_ROUTE_ORDER[currentIndex + 1] || null;
  }
  return null;
}

/**
 * Helper to find the previous route in the tour sequence.
 */
export function getPrevTourRoute(currentRoute: string): string | null {
  const currentIndex = TOUR_ROUTE_ORDER.indexOf(currentRoute);
  if (currentIndex > 0) {
    return TOUR_ROUTE_ORDER[currentIndex - 1] || null;
  }
  return null;
}

/**
 * Get display label for a route.
 */
export function getRouteLabel(route: string): string {
  const step = TOUR_STEPS.find((s) => s.route === route);
  return step?.routeLabel || "Next Page";
}
