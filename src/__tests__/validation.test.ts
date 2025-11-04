import { registrationSchema, loginSchema, phoneRegex } from '../utils/validation';
import { z } from 'zod';

describe('Validation Schemas', () => {
  describe('registrationSchema', () => {
    it('should validate correct registration data', () => {
      const validData = {
        email: 'test@example.com',
        password: 'Test123!@#',
        confirmPassword: 'Test123!@#',
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: '1234567890',
      };

      const result = registrationSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('should reject invalid email', () => {
      const invalidData = {
        email: 'invalid-email',
        password: 'Test123!@#',
        confirmPassword: 'Test123!@#',
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: '1234567890',
      };

      const result = registrationSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].path).toContainEqual('email');
      }
    });

    it('should reject weak password', () => {
      const invalidData = {
        email: 'test@example.com',
        password: 'weak',
        confirmPassword: 'weak',
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: '1234567890',
      };

      const result = registrationSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues.some(issue => issue.path.includes('password'))).toBe(true);
      }
    });

    it('should reject non-matching passwords when confirmPassword has a value', () => {
      const invalidData = {
        email: 'test@example.com',
        password: 'Test123!@#',
        confirmPassword: 'Different123!@#',
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: '1234567890',
      };

      const result = registrationSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues.some(issue => issue.path.includes('confirmPassword'))).toBe(
          true,
        );
      }
    });

    it('should not validate password match when confirmPassword is empty', () => {
      const dataWithEmptyConfirmPassword = {
        email: 'test@example.com',
        password: 'Test123!@#',
        confirmPassword: '',
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: '1234567890',
      };

      const result = registrationSchema.safeParse(dataWithEmptyConfirmPassword);
      expect(result.success).toBe(false);
      if (!result.success) {
        // Should only have error for empty confirmPassword required field, not password mismatch
        const confirmPasswordErrors = result.error.issues.filter(issue =>
          issue.path.includes('confirmPassword'),
        );
        expect(confirmPasswordErrors.length).toBeGreaterThan(0);
        // Verify no password mismatch error when confirmPassword is empty
        const mismatchError = confirmPasswordErrors.find(
          issue => issue.message === 'Passwords do not match',
        );
        expect(mismatchError).toBeUndefined();
      }
    });

    it('should validate password match only when both passwords have values', () => {
      // Test case: password has value, confirmPassword has value but doesn't match
      const nonMatchingPasswords = {
        email: 'test@example.com',
        password: 'Test123!@#',
        confirmPassword: 'Test123!@',
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: '1234567890',
      };

      const result = registrationSchema.safeParse(nonMatchingPasswords);
      expect(result.success).toBe(false);
      if (!result.success) {
        const confirmPasswordErrors = result.error.issues.filter(issue =>
          issue.path.includes('confirmPassword'),
        );
        const mismatchError = confirmPasswordErrors.find(
          issue => issue.message === 'Passwords do not match',
        );
        expect(mismatchError).toBeDefined();
      }
    });

    it('should reject empty required fields', () => {
      const invalidData = {
        email: '',
        password: 'Test123!@#',
        confirmPassword: 'Test123!@#',
        firstName: '',
        lastName: 'Doe',
        phoneNumber: '1234567890',
      };

      const result = registrationSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('should reject invalid phone number', () => {
      const invalidData = {
        email: 'test@example.com',
        password: 'Test123!@#',
        confirmPassword: 'Test123!@#',
        firstName: 'John',
        lastName: 'Doe',
        phoneNumber: '123',
      };

      const result = registrationSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues.some(issue => issue.path.includes('phoneNumber'))).toBe(true);
      }
    });
  });

  describe('loginSchema', () => {
    it('should validate correct login data', () => {
      const validData = {
        email: 'test@example.com',
        password: 'password123',
      };

      const result = loginSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('should reject invalid email', () => {
      const invalidData = {
        email: 'invalid-email',
        password: 'password123',
      };

      const result = loginSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('should reject empty password', () => {
      const invalidData = {
        email: 'test@example.com',
        password: '',
      };

      const result = loginSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });
  });

  describe('phoneRegex', () => {
    it('should match valid phone numbers', () => {
      expect(phoneRegex.test('1234567890')).toBe(true);
      expect(phoneRegex.test('(123) 456-7890')).toBe(true);
      expect(phoneRegex.test('+1-234-567-8900')).toBe(true);
      expect(phoneRegex.test('123-456-7890')).toBe(true);
    });

    it('should reject invalid phone numbers', () => {
      expect(phoneRegex.test('abc123')).toBe(false);
      expect(phoneRegex.test('123@456')).toBe(false);
    });
  });

  describe('password reset validation', () => {
    it('should validate password with minimum 8 characters and letters + numbers', () => {
      const validPasswords = ['Password1', 'Test1234', 'MyPass99'];

      validPasswords.forEach(password => {
        const schema = z.object({
          password: z
            .string()
            .min(8, 'Password must be at least 8 characters')
            .regex(/^(?=.*[A-Za-z])(?=.*\d).+$/, 'Must include letters and numbers'),
        });

        const result = schema.safeParse({ password });
        expect(result.success).toBe(true);
      });
    });

    it('should reject password shorter than 8 characters', () => {
      const schema = z.object({
        password: z
          .string()
          .min(8, 'Password must be at least 8 characters')
          .regex(/^(?=.*[A-Za-z])(?=.*\d).+$/, 'Must include letters and numbers'),
      });

      const result = schema.safeParse({ password: 'Short1' });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('8 characters');
      }
    });

    it('should reject password without letters', () => {
      const schema = z.object({
        password: z
          .string()
          .min(8, 'Password must be at least 8 characters')
          .regex(/^(?=.*[A-Za-z])(?=.*\d).+$/, 'Must include letters and numbers'),
      });

      const result = schema.safeParse({ password: '12345678' });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('letters and numbers');
      }
    });

    it('should reject password without numbers', () => {
      const schema = z.object({
        password: z
          .string()
          .min(8, 'Password must be at least 8 characters')
          .regex(/^(?=.*[A-Za-z])(?=.*\d).+$/, 'Must include letters and numbers'),
      });

      const result = schema.safeParse({ password: 'Password' });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.issues[0].message).toContain('letters and numbers');
      }
    });
  });
});
