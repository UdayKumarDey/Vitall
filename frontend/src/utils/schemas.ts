import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

export const registerSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
  role: z.enum(['customer', 'hospital_staff', 'vitalbytes_staff']).default('customer'),
  phone: z.string().optional(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

export const symptomCheckerSchema = z.object({
  symptoms: z.array(z.string()).min(1, 'Select at least one symptom'),
  duration: z.string().min(1, 'Duration is required'),
  severity: z.enum(['mild', 'moderate', 'severe']),
  relevantHistory: z.array(z.string()).default([]),
  freeTextNotes: z.string().optional(),
});

export const appointmentSchema = z.object({
  doctorId: z.string().min(1, 'Doctor is required'),
  slotDate: z.string().min(1, 'Date is required'),
  startTime: z.string().min(1, 'Start time is required'),
  endTime: z.string().min(1, 'End time is required'),
  notes: z.string().optional(),
});

export const chatMessageSchema = z.object({
  content: z.string().min(1, 'Message cannot be empty').max(5000, 'Message too long'),
});

export type LoginFormData = z.infer<typeof loginSchema>;
export type RegisterFormData = z.infer<typeof registerSchema>;
export type SymptomCheckerFormData = z.infer<typeof symptomCheckerSchema>;
export type AppointmentFormData = z.infer<typeof appointmentSchema>;
export type ChatMessageFormData = z.infer<typeof chatMessageSchema>;