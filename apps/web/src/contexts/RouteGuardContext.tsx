"use client";

import React, { createContext, useContext, useCallback, ReactNode } from "react";
import { useACL } from "../lib/hooks/useACL";
import { FeatureKey } from "../lib/const/acl.consts";

interface RouteGuardContextType {
  onBlockedRoute: (route: string) => void;
}

const RouteGuardContext = createContext<RouteGuardContextType | null>(null);

export const useRouteGuardContext = () => {
  const context = useContext(RouteGuardContext);
  if (!context) {
    // Return a no-op function if context is not available
    return {
      onBlockedRoute: () => {},
    };
  }
  return context;
};

interface RouteGuardProviderProps {
  children: ReactNode;
  onBlockedRoute: (route: string) => void;
}

export const RouteGuardProvider: React.FC<RouteGuardProviderProps> = ({
  children,
  onBlockedRoute,
}) => {
  return (
    <RouteGuardContext.Provider value={{ onBlockedRoute }}>
      {children}
    </RouteGuardContext.Provider>
  );
};

