import { useAuthStore } from '../store/authStore';
import { storage } from '../utils/storage';

jest.mock('expo-secure-store', () => ({
  setItemAsync: jest.fn(),
  getItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));

jest.mock('../utils/storage', () => ({
  storage: {
    getAllUsers: jest.fn(),
    saveUser: jest.fn(),
    getUserByEmail: jest.fn(),
    userExists: jest.fn(),
    savePassword: jest.fn(),
    getPasswordByEmail: jest.fn(),
    saveSession: jest.fn(),
    getSession: jest.fn(),
    clearSession: jest.fn(),
    getFailedLoginAttempts: jest.fn(),
    saveFailedLoginAttempts: jest.fn(),
    clearFailedLoginAttempts: jest.fn(),
    getLockoutUntil: jest.fn(),
    saveLockoutUntil: jest.fn(),
    clearLockout: jest.fn(),
    saveLastLockedEmail: jest.fn(),
    getLastLockedEmail: jest.fn(),
    clearLastLockedEmail: jest.fn(),
    clearRegistrationDraft: jest.fn(),
  },
}));

describe('Auth Store', () => {
  beforeEach(() => {
    useAuthStore.setState({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      failedLoginAttempts: 0,
    });
    jest.clearAllMocks();
  });

  describe('register', () => {
    it('should register a new user successfully', async () => {
      const registerData = {
        email: 'test@example.com',
        password: 'Test123!@#',
        confirmPassword: 'Test123!@#',
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: '1234567890',
      };

      (storage.userExists as jest.Mock).mockResolvedValue(false);
      (storage.saveUser as jest.Mock).mockResolvedValue(undefined);
      (storage.savePassword as jest.Mock).mockResolvedValue(undefined);
      (storage.clearRegistrationDraft as jest.Mock).mockResolvedValue(undefined);
      (storage.clearFailedLoginAttempts as jest.Mock).mockResolvedValue(undefined);

      const register = useAuthStore.getState().register;
      await register(registerData);

      const state = useAuthStore.getState();

      expect(state.isAuthenticated).toBe(false);
      expect(state.user).toBeNull();
      expect(storage.saveUser).toHaveBeenCalled();
      expect(storage.savePassword).toHaveBeenCalledWith(registerData.email, registerData.password);
    });
  });

  describe('login', () => {
    it('should login successfully with correct credentials', async () => {
      (storage.getUserByEmail as jest.Mock).mockResolvedValue({
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: '1234567890',
      });
      (storage.getPasswordByEmail as jest.Mock).mockResolvedValue('Test123!@#');
      (storage.getFailedLoginAttempts as jest.Mock).mockResolvedValue(0);
      (storage.getLockoutUntil as jest.Mock).mockResolvedValue(0);

      const login = useAuthStore.getState().login;
      const result = await login('test@example.com', 'Test123!@#');

      expect(result).toBe(true);
      const state = useAuthStore.getState();
      expect(state.isAuthenticated).toBe(true);
    });

    it('should fail login with incorrect credentials', async () => {
      (storage.getUserByEmail as jest.Mock).mockResolvedValue(null);
      (storage.getFailedLoginAttempts as jest.Mock).mockResolvedValue(0);

      const login = useAuthStore.getState().login;
      const result = await login('wrong@example.com', 'wrongpassword');

      expect(result).toBe(false);
      const state = useAuthStore.getState();
      expect(state.isAuthenticated).toBe(false);
    });

    it('should lock account after max failed attempts', async () => {
      const maxAttempts = useAuthStore.getState().maxFailedAttempts;
      const login = useAuthStore.getState().login;
      const isLockedOut = useAuthStore.getState().isLockedOut;

      (storage.getUserByEmail as jest.Mock).mockResolvedValue(null);
      let attemptCount = 0;
      (storage.getFailedLoginAttempts as jest.Mock).mockImplementation(() => {
        return Promise.resolve(attemptCount);
      });
      (storage.saveFailedLoginAttempts as jest.Mock).mockImplementation(() => {
        attemptCount++;
        return Promise.resolve();
      });
      (storage.saveLastLockedEmail as jest.Mock).mockResolvedValue(undefined);
      (storage.saveLockoutUntil as jest.Mock).mockResolvedValue(undefined);
      const futureTime = Date.now() + 5 * 60 * 1000; 
      (storage.getLockoutUntil as jest.Mock).mockResolvedValue(futureTime);
      (storage.getLastLockedEmail as jest.Mock).mockResolvedValue('test@example.com');

      for (let i = 0; i < maxAttempts; i++) {
        attemptCount = i;
        await login('test@example.com', 'wrongpassword');
      }

      const locked = await isLockedOut('test@example.com');
      expect(locked).toBe(true);
      expect(storage.saveLastLockedEmail).toHaveBeenCalledWith('test@example.com');
    });
  });

  describe('logout', () => {
    it('should logout and clear user data', async () => {
      useAuthStore.setState({
        user: {
          email: 'test@example.com',
          firstName: 'John',
          lastName: 'Doe',
          phoneNumber: '1234567890',
        },
        isAuthenticated: true,
      });

      const logout = useAuthStore.getState().logout;
      await logout();

      const state = useAuthStore.getState();
      expect(state.isAuthenticated).toBe(false);
      expect(state.user).toBeNull();
    });
  });

  describe('failed login attempts', () => {
    it('should increment failed attempts', async () => {
      (storage.getFailedLoginAttempts as jest.Mock).mockResolvedValue(0);
      const incrementFailedAttempts = useAuthStore.getState().incrementFailedAttempts;
      await incrementFailedAttempts('test@example.com');

      const state = useAuthStore.getState();
      expect(state.failedLoginAttempts).toBeGreaterThan(0);
    });

    it('should reset failed attempts', async () => {
      useAuthStore.setState({ failedLoginAttempts: 3 });
      const resetFailedAttempts = useAuthStore.getState().resetFailedAttempts;
      await resetFailedAttempts('test@example.com');

      const state = useAuthStore.getState();
      expect(state.failedLoginAttempts).toBe(0);
    });
  });

  describe('checkEmailExists', () => {
    it('should return true if email exists', async () => {
      (storage.userExists as jest.Mock).mockResolvedValue(true);
      const checkEmailExists = useAuthStore.getState().checkEmailExists;
      const result = await checkEmailExists('test@example.com');

      expect(result).toBe(true);
      expect(storage.userExists).toHaveBeenCalledWith('test@example.com');
    });

    it('should return false if email does not exist', async () => {
      (storage.userExists as jest.Mock).mockResolvedValue(false);
      const checkEmailExists = useAuthStore.getState().checkEmailExists;
      const result = await checkEmailExists('nonexistent@example.com');

      expect(result).toBe(false);
    });
  });

  describe('updatePassword', () => {
    it('should update password successfully for existing user', async () => {
      (storage.getUserByEmail as jest.Mock).mockResolvedValue({
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe',
      });
      (storage.savePassword as jest.Mock).mockResolvedValue(undefined);

      const updatePassword = useAuthStore.getState().updatePassword;
      const result = await updatePassword('test@example.com', 'NewPassword123');

      expect(result).toBe(true);
      expect(storage.getUserByEmail).toHaveBeenCalledWith('test@example.com');
      expect(storage.savePassword).toHaveBeenCalledWith('test@example.com', 'NewPassword123');
    });

    it('should return false if user does not exist', async () => {
      (storage.getUserByEmail as jest.Mock).mockResolvedValue(null);

      const updatePassword = useAuthStore.getState().updatePassword;
      const result = await updatePassword('nonexistent@example.com', 'NewPassword123');

      expect(result).toBe(false);
      expect(storage.savePassword).not.toHaveBeenCalled();
    });
  });

  describe('getOldPassword', () => {
    it('should return old password for existing user', async () => {
      (storage.getPasswordByEmail as jest.Mock).mockResolvedValue('OldPassword123');

      const getOldPassword = useAuthStore.getState().getOldPassword;
      const result = await getOldPassword('test@example.com');

      expect(result).toBe('OldPassword123');
      expect(storage.getPasswordByEmail).toHaveBeenCalledWith('test@example.com');
    });

    it('should return null if password does not exist', async () => {
      (storage.getPasswordByEmail as jest.Mock).mockResolvedValue(null);

      const getOldPassword = useAuthStore.getState().getOldPassword;
      const result = await getOldPassword('test@example.com');

      expect(result).toBe(null);
    });
  });

  describe('resetPassword', () => {
    it('should reset password successfully with correct old password', async () => {
      (storage.getUserByEmail as jest.Mock).mockResolvedValue({
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe',
      });
      (storage.getPasswordByEmail as jest.Mock).mockResolvedValue('OldPassword123');
      (storage.savePassword as jest.Mock).mockResolvedValue(undefined);

      const resetPassword = useAuthStore.getState().resetPassword;
      const result = await resetPassword('test@example.com', 'OldPassword123', 'NewPassword123');

      expect(result).toBe(true);
      expect(storage.savePassword).toHaveBeenCalledWith('test@example.com', 'NewPassword123');
    });

    it('should return false if old password is incorrect', async () => {
      (storage.getUserByEmail as jest.Mock).mockResolvedValue({
        email: 'test@example.com',
        firstName: 'John',
        lastName: 'Doe',
      });
      (storage.getPasswordByEmail as jest.Mock).mockResolvedValue('OldPassword123');

      const resetPassword = useAuthStore.getState().resetPassword;
      const result = await resetPassword('test@example.com', 'WrongPassword', 'NewPassword123');

      expect(result).toBe(false);
      expect(storage.savePassword).not.toHaveBeenCalled();
    });

    it('should return false if user does not exist', async () => {
      (storage.getUserByEmail as jest.Mock).mockResolvedValue(null);

      const resetPassword = useAuthStore.getState().resetPassword;
      const result = await resetPassword('nonexistent@example.com', 'OldPassword', 'NewPassword');

      expect(result).toBe(false);
    });
  });
});
