import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      role: null,
      isAuthenticated: false,
      isLoading: false,
      isAuthReady: false,
      setUser: (user) => set({ 
        user, 
        role: user?.role || "user", 
        isAuthenticated: !!user, 
        isLoading: false,
        isAuthReady: true 
      }),
      setLoading: (isLoading) => set({ isLoading }),
      setAuthReady: (isAuthReady) => set({ isAuthReady }),
      logout: () => set({ 
        user: null, 
        role: null, 
        isAuthenticated: false, 
        isLoading: false,
        isAuthReady: true
      }),
    }),
    {
      name: "auth-storage", // unique name for localStorage
      onRehydrateStorage: () => (state) => {
        // Set isAuthReady to true if we have persisted user data
        if (state?.user) {
          state.isAuthReady = true;
        }
      }
    }
  )
);
