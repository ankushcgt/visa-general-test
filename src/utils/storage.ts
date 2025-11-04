import * as SecureStore from 'expo-secure-store';

const STORAGE_KEYS = {
  USERS: 'users', // Map of all users: { [email]: User }
  SESSION: 'session', // Contains: { email, token }
  REGISTRATION_DRAFT: 'registration_draft',
  FAILED_LOGIN_ATTEMPTS: 'failed_login_attempts', // Map: { [email]: count }
  LAST_LOCKED_EMAIL: 'last_locked_email',
  PASSWORDS: 'passwords', // Map of passwords: { [email]: password }
  LOCKOUT_UNTIL: 'lockout_until', // Map: { [email]: timestampMs }
  THEME_PREFERENCE: 'theme_preference', // 'light' | 'dark'
} as const;

export const storage = {
  // Users management (multiple users support)
  async getAllUsers(): Promise<Record<string, any>> {
    try {
      const value = await SecureStore.getItemAsync(STORAGE_KEYS.USERS);
      if (!value) return {};
      return JSON.parse(value);
    } catch (error) {
      console.error('Error getting users:', error);
      return {};
    }
  },

  async saveUser(user: any): Promise<void> {
    try {
      const users = await this.getAllUsers();
      users[user.email] = user;
      await SecureStore.setItemAsync(STORAGE_KEYS.USERS, JSON.stringify(users));
    } catch (error) {
      console.error('Error saving user:', error);
      throw error;
    }
  },

  async getUserByEmail(email: string): Promise<any | null> {
    try {
      const users = await this.getAllUsers();
      return users[email] || null;
    } catch (error) {
      console.error('Error getting user by email:', error);
      return null;
    }
  },

  async userExists(email: string): Promise<boolean> {
    const user = await this.getUserByEmail(email);
    return user !== null;
  },

  async saveSession(email: string, sessionToken: string): Promise<void> {
    try {
      const session = JSON.stringify({ email, token: sessionToken });
      await SecureStore.setItemAsync(STORAGE_KEYS.SESSION, session);
    } catch (error) {
      console.error('Error saving session:', error);
      throw error;
    }
  },

  async getSession(): Promise<{ email: string; token: string } | null> {
    try {
      const value = await SecureStore.getItemAsync(STORAGE_KEYS.SESSION);
      if (!value) return null;
      return JSON.parse(value);
    } catch (error) {
      console.error('Error getting session:', error);
      return null;
    }
  },

  async clearSession(): Promise<void> {
    try {
      await SecureStore.deleteItemAsync(STORAGE_KEYS.SESSION);
    } catch (error) {
      console.error('Error clearing session:', error);
    }
  },

  async saveRegistrationDraft(data: string): Promise<void> {
    try {
      await SecureStore.setItemAsync(STORAGE_KEYS.REGISTRATION_DRAFT, data);
    } catch (error) {
      console.error('Error saving registration draft:', error);
      throw error;
    }
  },

  async getRegistrationDraft(): Promise<string | null> {
    try {
      const value = await SecureStore.getItemAsync(STORAGE_KEYS.REGISTRATION_DRAFT);
      if (value === null || value === undefined) {
        return null;
      }
      return typeof value === 'string' ? value : String(value);
    } catch (error) {
      console.error('Error getting registration draft:', error);
      try {
        await SecureStore.deleteItemAsync(STORAGE_KEYS.REGISTRATION_DRAFT);
      } catch (clearError) {
        console.error('Error clearing corrupted draft data:', clearError);
      }
      return null;
    }
  },

  async clearRegistrationDraft(): Promise<void> {
    try {
      await SecureStore.deleteItemAsync(STORAGE_KEYS.REGISTRATION_DRAFT);
    } catch (error) {
      console.error('Error clearing registration draft:', error);
    }
  },

  async getFailedLoginAttempts(email?: string): Promise<number> {
    try {
      const value = await SecureStore.getItemAsync(STORAGE_KEYS.FAILED_LOGIN_ATTEMPTS);
      if (!value) return 0;
      const attempts = JSON.parse(value);
      if (!email) return 0;
      return attempts[email] || 0;
    } catch (error) {
      console.error('Error getting failed login attempts:', error);
      return 0;
    }
  },

  async saveFailedLoginAttempts(email: string, count: number): Promise<void> {
    try {
      const value = await SecureStore.getItemAsync(STORAGE_KEYS.FAILED_LOGIN_ATTEMPTS);
      const attempts = value ? JSON.parse(value) : {};
      attempts[email] = count;
      await SecureStore.setItemAsync(STORAGE_KEYS.FAILED_LOGIN_ATTEMPTS, JSON.stringify(attempts));
    } catch (error) {
      console.error('Error saving failed login attempts:', error);
    }
  },

  async clearFailedLoginAttempts(email?: string): Promise<void> {
    try {
      if (email) {
        const value = await SecureStore.getItemAsync(STORAGE_KEYS.FAILED_LOGIN_ATTEMPTS);
        const attempts = value ? JSON.parse(value) : {};
        delete attempts[email];
        await SecureStore.setItemAsync(
          STORAGE_KEYS.FAILED_LOGIN_ATTEMPTS,
          JSON.stringify(attempts),
        );
      } else {
        await SecureStore.deleteItemAsync(STORAGE_KEYS.FAILED_LOGIN_ATTEMPTS);
      }
    } catch (error) {
      console.error('Error clearing failed login attempts:', error);
    }
  },

  async saveLastLockedEmail(email: string): Promise<void> {
    try {
      await SecureStore.setItemAsync(STORAGE_KEYS.LAST_LOCKED_EMAIL, email);
    } catch (error) {
      console.error('Error saving last locked email:', error);
    }
  },

  async getLastLockedEmail(): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync(STORAGE_KEYS.LAST_LOCKED_EMAIL);
    } catch (error) {
      console.error('Error getting last locked email:', error);
      return null;
    }
  },

  async clearLastLockedEmail(): Promise<void> {
    try {
      await SecureStore.deleteItemAsync(STORAGE_KEYS.LAST_LOCKED_EMAIL);
    } catch (error) {
      console.error('Error clearing last locked email:', error);
    }
  },

  async getLockoutUntil(email?: string): Promise<number> {
    try {
      const value = await SecureStore.getItemAsync(STORAGE_KEYS.LOCKOUT_UNTIL);
      if (!value || !email) return 0;
      const map = JSON.parse(value);
      return map[email] || 0;
    } catch (error) {
      console.error('Error getting lockout until:', error);
      return 0;
    }
  },

  async saveLockoutUntil(email: string, untilMs: number): Promise<void> {
    try {
      const value = await SecureStore.getItemAsync(STORAGE_KEYS.LOCKOUT_UNTIL);
      const map = value ? JSON.parse(value) : {};
      map[email] = untilMs;
      await SecureStore.setItemAsync(STORAGE_KEYS.LOCKOUT_UNTIL, JSON.stringify(map));
    } catch (error) {
      console.error('Error saving lockout until:', error);
    }
  },

  async clearLockout(email?: string): Promise<void> {
    try {
      if (email) {
        const value = await SecureStore.getItemAsync(STORAGE_KEYS.LOCKOUT_UNTIL);
        const map = value ? JSON.parse(value) : {};
        delete map[email];
        await SecureStore.setItemAsync(STORAGE_KEYS.LOCKOUT_UNTIL, JSON.stringify(map));
      } else {
        await SecureStore.deleteItemAsync(STORAGE_KEYS.LOCKOUT_UNTIL);
      }
    } catch (error) {
      console.error('Error clearing lockout:', error);
    }
  },

  async getAllPasswords(): Promise<Record<string, string>> {
    try {
      const value = await SecureStore.getItemAsync(STORAGE_KEYS.PASSWORDS);
      if (!value) return {};
      return JSON.parse(value);
    } catch (error) {
      console.error('Error getting passwords:', error);
      return {};
    }
  },

  async savePassword(email: string, password: string): Promise<void> {
    try {
      const passwords = await this.getAllPasswords();
      passwords[email] = password;
      await SecureStore.setItemAsync(STORAGE_KEYS.PASSWORDS, JSON.stringify(passwords));
    } catch (error) {
      console.error('Error saving password:', error);
      throw error;
    }
  },

  async getPasswordByEmail(email: string): Promise<string | null> {
    try {
      const passwords = await this.getAllPasswords();
      return passwords[email] || null;
    } catch (error) {
      console.error('Error getting password:', error);
      return null;
    }
  },

  async clearPassword(email?: string): Promise<void> {
    try {
      if (email) {
        const passwords = await this.getAllPasswords();
        delete passwords[email];
        await SecureStore.setItemAsync(STORAGE_KEYS.PASSWORDS, JSON.stringify(passwords));
      } else {
        await SecureStore.deleteItemAsync(STORAGE_KEYS.PASSWORDS);
      }
    } catch (error) {
      console.error('Error clearing password:', error);
    }
  },

  async clearAll(): Promise<void> {
    try {
      await SecureStore.deleteItemAsync(STORAGE_KEYS.USERS);
      await SecureStore.deleteItemAsync(STORAGE_KEYS.SESSION);
      await SecureStore.deleteItemAsync(STORAGE_KEYS.REGISTRATION_DRAFT);
      await SecureStore.deleteItemAsync(STORAGE_KEYS.FAILED_LOGIN_ATTEMPTS);
      await SecureStore.deleteItemAsync(STORAGE_KEYS.LAST_LOCKED_EMAIL);
      await SecureStore.deleteItemAsync(STORAGE_KEYS.PASSWORDS);
    } catch (error) {
      console.error('Error clearing all storage:', error);
    }
  },

  /**
   * Migration utility: Clears any corrupted data that might cause type casting errors
   * Call this on app initialization if you encounter storage errors after architecture changes
   */
  async clearCorruptedData(): Promise<void> {
    try {
      const keys = [
        STORAGE_KEYS.USERS,
        STORAGE_KEYS.SESSION,
        STORAGE_KEYS.REGISTRATION_DRAFT,
        STORAGE_KEYS.FAILED_LOGIN_ATTEMPTS,
        STORAGE_KEYS.PASSWORDS,
      ];

      for (const key of keys) {
        try {
          await SecureStore.getItemAsync(key);
        } catch (error) {
          console.warn(`Clearing corrupted data for key: ${key}`);
          try {
            await SecureStore.deleteItemAsync(key);
          } catch (deleteError) {}
        }
      }
    } catch (error) {
      console.error('Error during corrupted data cleanup:', error);
    }
  },

  async saveThemePreference(theme: 'light' | 'dark'): Promise<void> {
    try {
      await SecureStore.setItemAsync(STORAGE_KEYS.THEME_PREFERENCE, theme);
    } catch (error) {
      console.error('Error saving theme preference:', error);
      throw error;
    }
  },

  async getThemePreference(): Promise<'light' | 'dark' | null> {
    try {
      const value = await SecureStore.getItemAsync(STORAGE_KEYS.THEME_PREFERENCE);
      if (value === 'light' || value === 'dark') {
        return value;
      }
      return null;
    } catch (error) {
      console.error('Error getting theme preference:', error);
      return null;
    }
  },
};
