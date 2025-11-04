import { create } from 'zustand';
import { storage } from '../utils/storage';

export type ThemeMode = 'light' | 'dark';

interface ThemeState {
  theme: ThemeMode;
  initialize: () => Promise<void>;
  toggleTheme: () => Promise<void>;
  setTheme: (theme: ThemeMode) => Promise<void>;
}

const THEME_STORAGE_KEY = 'app_theme';

export const useThemeStore = create<ThemeState>((set, get) => ({
  theme: 'light',

  initialize: async () => {
    try {
      const savedTheme = await storage.getThemePreference();
      if (savedTheme === 'light' || savedTheme === 'dark') {
        set({ theme: savedTheme });
      }
    } catch (error) {
      console.error('Error initializing theme:', error);
      set({ theme: 'light' });
    }
  },

  toggleTheme: async () => {
    const currentTheme = get().theme;
    const newTheme: ThemeMode = currentTheme === 'light' ? 'dark' : 'light';
    await get().setTheme(newTheme);
  },

  setTheme: async (theme: ThemeMode) => {
    try {
      await storage.saveThemePreference(theme);
      set({ theme });
    } catch (error) {
      console.error('Error saving theme:', error);
    }
  },
}));
