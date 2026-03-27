import { create } from "zustand";
import type { ThemeKey } from "./themes";
import type { Profile } from "./database.types";

interface YawpStore {
  // Auth
  currentUser: Profile | null;
  setCurrentUser: (user: Profile | null) => void;

  // Theme
  theme: ThemeKey;
  setTheme: (theme: ThemeKey) => void;

  // UI
  toast: string | null;
  showToast: (message: string) => void;

  // Unread counts (updated via realtime)
  unreadDMs: number;
  unreadNotifs: number;
  setUnreadDMs: (count: number) => void;
  setUnreadNotifs: (count: number) => void;
}

export const useYawpStore = create<YawpStore>((set) => ({
  currentUser: null,
  setCurrentUser: (user) => set({ currentUser: user }),

  theme: "terminal",
  setTheme: (theme) => {
    set({ theme });
    // Persist to localStorage
    if (typeof window !== "undefined") {
      localStorage.setItem("yawp-theme", theme);
    }
  },

  toast: null,
  showToast: (message) => {
    set({ toast: message });
    setTimeout(() => set({ toast: null }), 2500);
  },

  unreadDMs: 0,
  unreadNotifs: 0,
  setUnreadDMs: (count) => set({ unreadDMs: count }),
  setUnreadNotifs: (count) => set({ unreadNotifs: count }),
}));
