import { z } from 'zod';
import { isValidIndianPinCode } from '@/lib/india';

export const propertySchema = z.object({
  name: z.string().trim().min(2, 'Property name is required').max(120),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]+$/, 'Slug must use lowercase letters, numbers, and hyphens')
    .min(3)
    .max(60),
  category: z.enum([
    'pg',
    'hostel',
    'co_living',
    'student',
    'working_professional',
    'managed_rental',
  ]),
  genderPolicy: z.enum(['male', 'female', 'co_ed']),
  city: z.string().trim().min(2, 'City is required'),
  locality: z.string().trim().min(2, 'Locality is required'),
  state: z.string().trim().min(2, 'State is required'),
  pinCode: z
    .string()
    .trim()
    .refine(isValidIndianPinCode, 'Enter a valid 6-digit Indian PIN code'),
});

export type PropertyFormValues = z.infer<typeof propertySchema>;

export const roomSchema = z.object({
  roomNumber: z.string().trim().min(1, 'Room number is required').max(20),
  sharingType: z.enum(['single', 'double', 'triple', 'quad', 'dorm']),
  capacity: z.coerce.number().int().min(1).max(20),
  defaultRentRupees: z.coerce.number().min(0, 'Rent cannot be negative'),
  defaultDepositRupees: z.coerce.number().min(0, 'Deposit cannot be negative'),
});

export type RoomFormValues = z.infer<typeof roomSchema>;
