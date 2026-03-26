// Authentication utility functions

export const setAuthToken = (token: string) => {
  if (typeof window !== "undefined") {
    localStorage.setItem("auth_token", token);
    // Also set in cookie for middleware
    document.cookie = `auth_token=${token}; path=/; max-age=${60 * 60 * 24 * 7}`; // 7 days
  }
};

export const getAuthToken = (): string | null => {
  if (typeof window !== "undefined") {
    return localStorage.getItem("auth_token");
  }
  return null;
};

export const removeAuthToken = () => {
  if (typeof window !== "undefined") {
    localStorage.removeItem("auth_token");
    // Remove from cookie
    document.cookie = "auth_token=; path=/; max-age=0";
  }
};

export const isAuthenticated = (): boolean => {
  return !!getAuthToken();
};
