import React from "react";
import { useAppTour } from "../../../contexts/AppTourContext";
import { HelpCircle } from "lucide-react";

/**
 * A simple question mark icon button to start the application tour.
 * Styled to be black and white as per user request.
 */
const StartTourButton: React.FC = () => {
  const { startTour, isTourRunning } = useAppTour();

  // Don't show the button if the tour is already running
  if (isTourRunning) return null;

  return (
    <button
      onClick={startTour}
      title="Start Application Tour"
      className="flex items-center justify-center w-8 h-8 rounded-full bg-white border border-black text-black hover:bg-black hover:text-white transition-colors duration-200 shadow-sm"
      aria-label="Help"
    >
      <HelpCircle size={20} />
    </button>
  );
};

export default StartTourButton;
