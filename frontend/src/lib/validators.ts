import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Invalid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const registerSchema = z.object({
  email: z.string().email("Invalid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  first_name: z.string().min(1, "First name is required"),
  last_name: z.string().min(1, "Last name is required"),
  phone: z.string().optional(),
});

export const clientSchema = z.object({
  email: z.string().email("Invalid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  first_name: z.string().min(1, "First name is required"),
  last_name: z.string().min(1, "Last name is required"),
  phone: z.string().optional(),
  address: z.string().optional(),
  emergency_contact: z.string().optional(),
  emergency_phone: z.string().optional(),
  notes: z.string().optional(),
});

export const clientEditSchema = z.object({
  first_name: z.string().min(1, "First name is required"),
  last_name: z.string().min(1, "Last name is required"),
  phone: z.string().optional(),
  address: z.string().optional(),
  emergency_contact: z.string().optional(),
  emergency_phone: z.string().optional(),
  notes: z.string().optional(),
});

export const dogSchema = z.object({
  name: z.string().min(1, "Name is required"),
  breed: z.string().optional(),
  date_of_birth: z.string().optional(),
  weight_kg: z.coerce.number().positive().optional().or(z.literal("")),
  sex: z.string().optional(),
  is_neutered: z.boolean().default(false),
  medical_notes: z.string().optional(),
  behavior_notes: z.string().optional(),
});

export const caseSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  category: z.string().default("other"),
  severity: z.string().default("medium"),
  status: z.string().default("new"),
});

export const planSchema = z.object({
  title: z.string().min(1, "Title is required"),
  objective: z.string().optional(),
  methodology: z.string().optional(),
  frequency: z.string().optional(),
  success_criteria: z.string().optional(),
  status: z.string().default("draft"),
  visible_to_client: z.boolean().default(false),
});

export const stepSchema = z.object({
  title: z.string().min(1, "Title is required"),
  instructions: z.string().optional(),
  homework: z.string().optional(),
  duration_minutes: z.coerce.number().int().positive().optional().or(z.literal("")),
  repetitions: z.coerce.number().int().positive().optional().or(z.literal("")),
  status: z.string().default("pending"),
  visible_to_client: z.boolean().default(true),
});

export const sessionSchema = z.object({
  session_type: z.string().default("in_person"),
  scheduled_at: z.string().min(1, "Date is required"),
  duration_minutes: z.coerce.number().int().positive().optional().or(z.literal("")),
  notes: z.string().optional(),
  observations: z.string().optional(),
  homework_given: z.string().optional(),
  next_session_date: z.string().optional(),
});

export type LoginFormData = z.infer<typeof loginSchema>;
export type RegisterFormData = z.infer<typeof registerSchema>;
export type ClientFormData = z.infer<typeof clientSchema>;
export type ClientEditFormData = z.infer<typeof clientEditSchema>;
export type DogFormData = z.infer<typeof dogSchema>;
export type CaseFormData = z.infer<typeof caseSchema>;
export type PlanFormData = z.infer<typeof planSchema>;
export type StepFormData = z.infer<typeof stepSchema>;
export type SessionFormData = z.infer<typeof sessionSchema>;
