import { z } from 'zod';

export const registerSchema = z.object({
  phone: z.string().regex(/^\+91\d{10}$/, 'Phone must be +91 followed by 10 digits'),
  firstName: z.string().min(2).max(50),
  lastName: z.string().min(1).max(50),
  role: z.enum(['STUDENT', 'TEACHER', 'ADMIN']).default('STUDENT'),
  grade: z.string().optional(),
  preferredLanguage: z.string().default('hi'),
});

export const verifyOtpSchema = z.object({
  phone: z.string().regex(/^\+91\d{10}$/),
  otp: z.string().length(6),
});

export const loginSchema = z.object({
  phone: z.string().regex(/^\+91\d{10}$/),
});

export const adminLoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});
