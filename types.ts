
export enum IncidentStatus {
  NEW = 'NEW',
  REVIEWING = 'REVIEWING',
  IN_PROGRESS = 'IN_PROGRESS',
  RESOLVED = 'RESOLVED'
}

export enum UrgencyLevel {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL'
}

export interface Incident {
  id: string;
  created_at: string;
  student_name?: string; // Optional for anonymous
  grade?: string;
  incident_type: string;
  description: string;
  location: string;
  date_of_incident: string;
  status: IncidentStatus;
  urgency: UrgencyLevel;
  ai_analysis?: string;
}

export interface User {
  id: string;
  email: string;
  role: 'admin' | 'teacher';
}

export interface AppState {
  user: User | null;
  isAuthenticated: boolean;
  incidents: Incident[];
  loading: boolean;
}
