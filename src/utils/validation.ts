import { z } from 'zod';

export const phoneRegex = /^[\d\s\-\+\(\)]+$/;

export const registrationSchema = z
  .object({
    email: z.string().min(1, 'Email is required').email('Please enter a valid email address'),

    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
      .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
      .regex(/[0-9]/, 'Password must contain at least one number')
      .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character'),

    confirmPassword: z.string().min(1, 'Please confirm your password'),

    firstName: z.string().min(1, 'First name is required').trim(),

    lastName: z.string().min(1, 'Last name is required').trim(),

    phoneNumber: z
      .string()
      .trim()
      .nonempty('Phone number is required')
      .regex(/^\d+$/, 'Phone number must contain only digits')
      .refine(val => val.length === 10, {
        message: 'Phone number must be exactly 10 digits',
      }),
  })
  .refine(
    data => {
      if (!data.confirmPassword || data.confirmPassword.length === 0) {
        return true;
      }
      return data.password === data.confirmPassword;
    },
    {
      message: 'Passwords do not match',
      path: ['confirmPassword'],
    },
  );

export const loginSchema = z.object({
  email: z.string().min(1, 'Email is required').email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export type RegistrationFormData = z.infer<typeof registrationSchema>;
export type LoginFormData = z.infer<typeof loginSchema>;
