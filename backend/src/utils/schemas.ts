import { z } from 'zod';

export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
  phone: z.string().optional(),
  role: z.enum(['customer', 'hospital_staff', 'vitalbytes_staff']).default('customer'),
  hospitalData: z.object({
    name: z.string(),
    address: z.string(),
    city: z.string(),
    state: z.string(),
    phone: z.string(),
    email: z.string().email(),
    licenseNumber: z.string(),
    description: z.string().optional(),
  }).optional(),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required'),
});

export const symptomInputSchema = z.object({
  symptoms: z.array(z.string().min(1)).min(1, 'At least one symptom is required'),
  duration: z.string().min(1, 'Duration is required'),
  severity: z.enum(['mild', 'moderate', 'severe']),
  relevantHistory: z.array(z.string()).default([]),
  freeTextNotes: z.string().optional(),
});

export const doctorSearchSchema = z.object({
  specialty: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  minFee: z.coerce.number().optional(),
  maxFee: z.coerce.number().optional(),
  availableDate: z.string().optional(),
  page: z.coerce.number().default(1),
  pageSize: z.coerce.number().default(10),
});

export const appointmentCreateSchema = z.object({
  doctorId: z.string().min(1, 'Doctor ID is required'),
  slotDate: z.string().datetime('Invalid date format'),
  startTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, 'Invalid time format (HH:MM)'),
  endTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, 'Invalid time format (HH:MM)'),
  notes: z.string().optional(),
});

export const appointmentUpdateSchema = z.object({
  status: z.enum(['pending', 'confirmed', 'cancelled', 'completed', 'no-show']).optional(),
  notes: z.string().optional(),
});

export const hospitalApprovalSchema = z.object({
  hospitalId: z.string().min(1, 'Hospital ID is required'),
  action: z.enum(['approve', 'reject']),
  reason: z.string().optional(),
});

export const chatMessageSchema = z.object({
  content: z.string().min(1, 'Message content is required'),
});