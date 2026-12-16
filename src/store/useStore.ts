import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  xp: number;
  level: number;
  streakDays: number;
  hearts: number;
  role: "USER" | "ADMIN";
  isElite?: boolean;
  eliteSince?: string;
  totalDonated?: number;
}

export type UIFont = "be-vietnam" | "itim" | "nunito";
export type FontScale = 100 | 110 | 120;
export type TTSVoice = "female" | "male";
export type TTSRate = "normal" | "slow";

interface AppState {
  user: User | null;
  isAuthenticated: boolean;
  hearts: number;
  currentLesson: string | null;
  completedLessons: string[];
  dailyXP: number;
  theme: "light" | "dark";
  uiFont: UIFont;
  fontScale: FontScale;
  showPhonetic: boolean;
  ttsVoice: TTSVoice;
  ttsRate: TTSRate;
  deviceOS: "auto" | "ios" | "android" | "desktop";

  setUser: (user: User | null) => void;
  setAuthenticated: (val: boolean) => void;
  loseHeart: () => void;
  gainHeart: () => void;
  addXP: (amount: number) => void;
  setCurrentLesson: (id: string | null) => void;
  completeLesson: (id: string) => void;
  toggleTheme: () => void;
  setTheme: (theme: "light" | "dark") => void;
  setUIFont: (font: UIFont) => void;
  setFontScale: (scale: FontScale) => void;
  togglePhonetic: () => void;
  setTTSVoice: (voice: TTSVoice) => void;
  setTTSRate: (rate: TTSRate) => void;
  setDeviceOS: (os: "auto" | "ios" | "android" | "desktop") => void;
  setUserElite: (amount?: number) => void;
  logout: () => void;
}

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      hearts: 5,
      currentLesson: null,
      completedLessons: [],
      dailyXP: 0,
      theme: "light",
      uiFont: "be-vietnam",
      fontScale: 100,
      showPhonetic: true,
      ttsVoice: "female",
      ttsRate: "normal",
      deviceOS: "auto",

      setUser: (user) => set({ user, isAuthenticated: !!user }),
      setAuthenticated: (val) => set({ isAuthenticated: val }),
      loseHeart: () =>
        set((state) => ({ hearts: Math.max(0, state.hearts - 1) })),
      gainHeart: () =>
        set((state) => ({ hearts: Math.min(5, state.hearts + 1) })),
      addXP: (amount) =>
        set((state) => ({
          dailyXP: state.dailyXP + amount,
          user: state.user
            ? { ...state.user, xp: state.user.xp + amount }
            : null,
        })),
      setCurrentLesson: (id) => set({ currentLesson: id }),
      completeLesson: (id) =>
        set((state) => ({
          completedLessons: [...new Set([...state.completedLessons, id])],
        })),
      toggleTheme: () =>
        set((state) => ({
          theme: state.theme === "light" ? "dark" : "light",
        })),
      setTheme: (theme) => set({ theme }),
      setUIFont: (uiFont) => set({ uiFont }),
      setFontScale: (fontScale) => set({ fontScale }),
      togglePhonetic: () =>
        set((state) => ({ showPhonetic: !state.showPhonetic })),
      setTTSVoice: (ttsVoice) => set({ ttsVoice }),
      setTTSRate: (ttsRate) => set({ ttsRate }),
      setDeviceOS: (os) => set({ deviceOS: os }),
      setUserElite: (amount = 0) =>
        set((state) => ({
          user: state.user
            ? {
                ...state.user,
                isElite: true,
                eliteSince: state.user.eliteSince || new Date().toISOString(),
                totalDonated: (state.user.totalDonated || 0) + amount,
              }
            : null,
        })),
      logout: () =>
        set({
          user: null,
          isAuthenticated: false,
          hearts: 5,
          currentLesson: null,
          completedLessons: [],
          dailyXP: 0,
        }),
    }),
    { name: "khmer-learn-store" }
  )
);
