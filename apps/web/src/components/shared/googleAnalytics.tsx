"use client";

import { GoogleAnalytics } from "nextjs-google-analytics";

const GoogleAnalyticsComponent = () => {
  const gaId = process.env.NEXT_PUBLIC_GA_ID;

  // Only render if GA ID is available
  if (!gaId) {
    return null;
  }

  return <GoogleAnalytics trackPageViews gaMeasurementId={gaId} />;
};

export default GoogleAnalyticsComponent;
