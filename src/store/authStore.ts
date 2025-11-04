import { create } from 'zustand';
import { User, RegistrationData } from '../types';
import { storage } from '../utils/storage';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  failedLoginAttempts: number;
  maxFailedAttempts: number;
  lastLockedEmail: string | null;
  initialize: () => Promise<void>;
  register: (data: RegistrationData) => Promise<void>;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  incrementFailedAttempts: (email: string) => Promise<void>;
  resetFailedAttempts: (email?: string) => Promise<void>;
  isLockedOut: (email?: string) => Promise<boolean>;
  checkEmailExists: (email: string) => Promise<boolean>;
  resetPassword: (email: string, oldPassword: string, newPassword: string) => Promise<boolean>;
  updatePassword: (email: string, newPassword: string) => Promise<boolean>;
  getOldPassword: (email: string) => Promise<string | null>;
  verifyOldPassword: (email: string, candidate: string) => Promise<boolean>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  failedLoginAttempts: 0,
  maxFailedAttempts: 5,
  lastLockedEmail: null,

  initialize: async () => {
    try {
      await storage.clearCorruptedData();

      const session = await storage.getSession();
      const attempts = 0;
      const lastLockedEmail = await storage.getLastLockedEmail();

      if (session && session.email) {
        const user = await storage.getUserByEmail(session.email);
        if (user) {
          set({
            user,
            isAuthenticated: true,
            isLoading: false,
            failedLoginAttempts: attempts,
            lastLockedEmail,
          });
          return;
        }
      }
      set({ isLoading: false, failedLoginAttempts: attempts, lastLockedEmail });
    } catch (error) {
      console.error('Error initializing auth:', error);
      try {
        await storage.clearCorruptedData();
      } catch (clearError) {
        console.error('Error clearing corrupted data on init:', clearError);
      }
      set({ isLoading: false });
    }
  },

  register: async (data: RegistrationData) => {
    try {
      const exists = await storage.userExists(data.email);
      if (exists) {
        throw new Error('Email already registered. Please use a different email or login.');
      }

      const user: User = {
        email: data.email,
        firstName: data.firstName,
        lastName: data.lastName,
        phoneNumber: data.phoneNumber,
      };

      await storage.saveUser(user);
      await storage.savePassword(data.email, data.password);

      await storage.clearRegistrationDraft();

      set({
        user: null,
        isAuthenticated: false,
        failedLoginAttempts: 0,
      });

      await storage.clearFailedLoginAttempts(data.email);
    } catch (error) {
      console.error('Error during registration:', error);
      throw error;
    }
  },

  login: async (email: string, password: string): Promise<boolean> => {
    try {
      const state = get();

      if (await state.isLockedOut(email)) {
        return false;
      }

      const user = await storage.getUserByEmail(email);
      if (!user) {
        await state.incrementFailedAttempts(email);
        return false;
      }

      const storedPassword = await storage.getPasswordByEmail(email);
      if (!storedPassword || storedPassword !== password) {
        await state.incrementFailedAttempts(email);
        return false;
      }

      const sessionToken = `session_${Date.now()}_${Math.random().toString(36).substring(7)}`;
      await storage.saveSession(email, sessionToken);
      await state.resetFailedAttempts(email);
      await storage.clearLastLockedEmail();

      set({
        user,
        isAuthenticated: true,
        lastLockedEmail: null,
      });

      return true;
    } catch (error) {
      console.error('Error during login:', error);
      await get().incrementFailedAttempts(email);
      return false;
    }
  },

  logout: async () => {
    try {
      await storage.clearSession();
      await storage.clearRegistrationDraft();
      set({
        user: null,
        isAuthenticated: false,
        failedLoginAttempts: 0,
      });
    } catch (error) {
      console.error('Error during logout:', error);
    }
  },

  incrementFailedAttempts: async (email: string) => {
    const currentAttempts = await storage.getFailedLoginAttempts(email);
    const attempts = currentAttempts + 1;
    await storage.saveFailedLoginAttempts(email, attempts);
    set({ failedLoginAttempts: attempts });
    if (attempts >= get().maxFailedAttempts) {
      await storage.saveLastLockedEmail(email);
      const lockoutMs = Date.now() + 5 * 60 * 1000;
      await storage.saveLockoutUntil(email, lockoutMs);
      set({ lastLockedEmail: email });
    }
  },

  resetFailedAttempts: async (email?: string) => {
    if (email) {
      await storage.clearFailedLoginAttempts(email);
    } else {
      await storage.clearFailedLoginAttempts();
    }
    set({ failedLoginAttempts: 0 });
  },

  isLockedOut: async (email?: string) => {
    if (!email) {
      const locked = get().failedLoginAttempts >= get().maxFailedAttempts;
      return locked;
    }
    const attempts = await storage.getFailedLoginAttempts(email);
    const locked = attempts >= get().maxFailedAttempts;
    const until = await storage.getLockoutUntil(email);
    if (!locked || !until) return false;
    if (Date.now() >= until) {
      await storage.clearLockout(email);
      await storage.clearFailedLoginAttempts(email);
      set({ failedLoginAttempts: 0, lastLockedEmail: null });
      return false;
    }
    const last = get().lastLockedEmail;
    return !!last && last === email;
  },

  checkEmailExists: async (email: string): Promise<boolean> => {
    return await storage.userExists(email);
  },

  resetPassword: async (
    email: string,
    oldPassword: string,
    newPassword: string,
  ): Promise<boolean> => {
    try {
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return false;
      }

      const storedPassword = await storage.getPasswordByEmail(email);
      if (!storedPassword || storedPassword !== oldPassword) {
        return false;
      }

      await storage.savePassword(email, newPassword);
      return true;
    } catch (error) {
      console.error('Error resetting password:', error);
      return false;
    }
  },

  updatePassword: async (email: string, newPassword: string): Promise<boolean> => {
    try {
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return false;
      }

      await storage.savePassword(email, newPassword);
      return true;
    } catch (error) {
      console.error('Error updating password:', error);
      return false;
    }
  },

  getOldPassword: async (email: string): Promise<string | null> => {
    try {
      return await storage.getPasswordByEmail(email);
    } catch (error) {
      console.error('Error getting old password:', error);
      return null;
    }
  },

  verifyOldPassword: async (email: string, candidate: string): Promise<boolean> => {
    try {
      const storedPassword = await storage.getPasswordByEmail(email);
      return !!storedPassword && storedPassword === candidate;
    } catch (error) {
      console.error('Error verifying old password:', error);
      return false;
    }
  },
}));
