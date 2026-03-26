"use client";

import React, { useEffect } from "react";
import { Button } from "@repo/ui/components/ui/button";
import { Lock, Crown, X, Sparkles } from "lucide-react";

interface UpgradeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpgrade: () => void;
  featureName: string;
  requiredPlanName: string;
  currentPlanName: string;
}

/**
 * UpgradeModal - Custom simple modal for locked features
 * Shows when user clicks on a locked sidebar menu item
 */
const UpgradeModal: React.FC<UpgradeModalProps> = ({
  isOpen,
  onClose,
  onUpgrade,
  featureName,
  requiredPlanName,
  currentPlanName,
}) => {
  // Prevent body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop - no click to close */}
      <div className="fixed inset-0 bg-black/50 z-[9998] backdrop-blur-sm" />

      {/* Modal Container with proper margins */}
      <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 pointer-events-none">
        <div
          className="bg-white rounded-[20px] shadow-2xl max-w-md w-full pointer-events-auto animate-in fade-in-0 zoom-in-95 duration-200 mx-4 my-4 relative"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close Button - Inside modal, top right */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full hover:bg-gray-100 transition-colors z-10"
            aria-label="Close modal"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>

          {/* Content with proper padding */}
          <div className="p-6">
            {/* Icon Section */}
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
                <Lock className="w-8 h-8 text-primary" />
              </div>
            </div>

            {/* Title */}
            <h2 className="text-xl font-bold font-acorn text-center text-black mb-2">
              {featureName} is Locked
            </h2>

            {/* Feature Name */}
            <p className="text-center text-gray-600 font-ttCommons mb-4 text-sm">
              This feature is not available in your current plan.
            </p>

            {/* Current Plan */}
            <div className="bg-gray-50 rounded-lg p-3 mb-4 text-center">
              <p className="text-xs text-gray-500 mb-1">Your Current Plan</p>
              <p className="text-sm font-semibold text-gray-800">
                {currentPlanName}
              </p>
            </div>

            {/* Upgrade Message */}
            <div className="bg-primary/5 border border-primary/20 rounded-lg p-4 mb-6">
              <div className="flex items-start gap-3">
                <Crown className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-black mb-1">
                    Upgrade Required
                  </p>
                  <p className="text-xs text-gray-600 font-ttCommons">
                    Upgrade to <strong>"{requiredPlanName}"</strong> plan to
                    access this feature.
                  </p>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col gap-3">
              <Button
                onClick={onUpgrade}
                className="w-full h-11 text-base font-semibold"
              >
                <Sparkles className="w-4 h-4 mr-2" />
                Upgrade Plan
              </Button>
              <Button
                variant="outline"
                onClick={onClose}
                className="w-full h-10 border-gray-300"
              >
                Cancel
              </Button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default UpgradeModal;

