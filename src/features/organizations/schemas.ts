import { z } from 'zod';
import { normalizeIndianPhone } from '@/lib/india';

export const signInSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

export type SignInValues = z.infer<typeof signInSchema>;

export const onboardingOrgSchema = z.object({
  legalName: z.string().trim().min(2, 'Legal name is required').max(120),
  displayName: z.string().trim().min(2, 'Display name is required').max(80),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]+$/, 'Slug must contain only lowercase letters, numbers, and hyphens')
    .min(3, 'Slug must be at least 3 characters')
    .max(50),
  contactPhone: z
    .string()
    .trim()
    .optional()
    .refine(
      (val) => !val || normalizeIndianPhone(val) !== null,
      'Enter a valid 10-digit Indian mobile number (+91 optional)',
    ),
  contactEmail: z.string().email('Enter a valid email').optional().or(z.literal('')),
});

export type OnboardingOrgValues = z.infer<typeof onboardingOrgSchema>;
