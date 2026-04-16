export type UserRole = "educator" | "client";

export interface User {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  phone: string | null;
  role: UserRole;
  is_active: boolean;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  role: UserRole;
  user_id: string;
}

export interface Client {
  id: string;
  user_id: string;
  address: string | null;
  emergency_contact: string | null;
  emergency_phone: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  email: string | null;
  first_name: string | null;
  last_name: string | null;
  phone: string | null;
}

export interface Dog {
  id: string;
  client_id: string;
  name: string;
  breed: string | null;
  date_of_birth: string | null;
  weight_kg: number | null;
  sex: string | null;
  is_neutered: boolean;
  medical_notes: string | null;
  behavior_notes: string | null;
  photo_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface BehaviorCase {
  id: string;
  dog_id: string;
  title: string;
  description: string | null;
  category: string;
  severity: string;
  status: string;
  created_at: string;
  updated_at: string;
  dog_name: string | null;
}

export interface TrainingPlan {
  id: string;
  case_id: string;
  title: string;
  objective: string | null;
  methodology: string | null;
  frequency: string | null;
  success_criteria: string | null;
  progress_pct: number;
  status: string;
  visible_to_client: boolean;
  created_at: string;
  updated_at: string;
  dog_name: string | null;
  case_title: string | null;
}

export interface TrainingStep {
  id: string;
  plan_id: string;
  title: string;
  instructions: string | null;
  homework: string | null;
  duration_minutes: number | null;
  repetitions: number | null;
  status: string;
  order: number;
  visible_to_client: boolean;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface Session {
  id: string;
  dog_id: string;
  plan_id: string | null;
  session_type: string;
  scheduled_at: string;
  duration_minutes: number | null;
  notes: string | null;
  observations: string | null;
  homework_given: string | null;
  next_session_date: string | null;
  created_at: string;
  updated_at: string;
  dog_name: string | null;
  plan_title: string | null;
}

export interface FileRecord {
  id: string;
  entity_type: string;
  entity_id: string;
  original_filename: string;
  stored_path: string;
  file_size: number;
  content_type: string;
  uploaded_by: string | null;
  visible_to_client: boolean;
  created_at: string;
}

export interface Comment {
  id: string;
  entity_type: string;
  entity_id: string;
  user_id: string;
  content: string;
  created_at: string;
  updated_at: string;
  user_name: string | null;
}

export interface DashboardStats {
  active_clients: number;
  total_dogs: number;
  active_plans: number;
  total_sessions: number;
  completed_cases: number;
  in_progress_cases: number;
}

export interface DashboardResponse {
  stats: DashboardStats;
  case_status_distribution: { status: string; count: number }[];
  plan_progress_distribution: { range: string; count: number }[];
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
}

export interface PortalDashboard {
  dogs_count: number;
  active_plans_count: number;
  pending_homework: {
    step_id: string;
    plan_title: string;
    step_title: string;
    homework: string;
    status: string;
  }[];
  upcoming_sessions: {
    id: string;
    scheduled_at: string;
    session_type: string;
    dog_name: string | null;
  }[];
  plans: {
    id: string;
    title: string;
    progress_pct: number;
    status: string;
  }[];
}
