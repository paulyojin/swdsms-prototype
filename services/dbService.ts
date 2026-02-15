
import { Incident, IncidentStatus, UrgencyLevel, User } from "../types";

const DB_KEY = "swdsms_incidents";
const AUTH_KEY = "swdsms_auth";

// Initial mock data
const MOCK_INCIDENTS: Incident[] = [
  {
    id: "1",
    created_at: new Date().toISOString(),
    student_name: "Anonymous",
    incident_type: "Bullying",
    description: "Witnessed cyberbullying in the school Discord group.",
    location: "Online",
    date_of_incident: "2024-05-10",
    status: IncidentStatus.NEW,
    urgency: UrgencyLevel.MEDIUM,
    ai_analysis: "This report indicates a pattern of online harassment. Recommendation: Contact digital safety officer."
  },
  {
    id: "2",
    created_at: new Date().toISOString(),
    student_name: "John Doe",
    grade: "10th",
    incident_type: "Mental Health Concern",
    description: "Student expressed significant distress during lunch.",
    location: "Cafeteria",
    date_of_incident: "2024-05-12",
    status: IncidentStatus.IN_PROGRESS,
    urgency: UrgencyLevel.HIGH,
    ai_analysis: "High priority. Student needs immediate counselor intervention."
  }
];

export const dbService = {
  getIncidents: (): Incident[] => {
    const stored = localStorage.getItem(DB_KEY);
    if (!stored) {
      localStorage.setItem(DB_KEY, JSON.stringify(MOCK_INCIDENTS));
      return MOCK_INCIDENTS;
    }
    return JSON.parse(stored);
  },

  addIncident: (incident: Omit<Incident, "id" | "created_at" | "status" | "urgency">): Incident => {
    const incidents = dbService.getIncidents();
    const newIncident: Incident = {
      ...incident,
      id: Math.random().toString(36).substr(2, 9),
      created_at: new Date().toISOString(),
      status: IncidentStatus.NEW,
      urgency: UrgencyLevel.LOW, // Default, updated by AI later or manually
    };
    const updated = [newIncident, ...incidents];
    localStorage.setItem(DB_KEY, JSON.stringify(updated));
    return newIncident;
  },

  updateIncident: (id: string, updates: Partial<Incident>): Incident[] => {
    const incidents = dbService.getIncidents();
    const updated = incidents.map(i => i.id === id ? { ...i, ...updates } : i);
    localStorage.setItem(DB_KEY, JSON.stringify(updated));
    return updated;
  },

  login: (email: string, pass: string): User | null => {
    // Demo login: admin@school.edu / password
    if (email === "admin@school.edu" && pass === "password") {
      const user: User = { id: "u1", email, role: 'admin' };
      localStorage.setItem(AUTH_KEY, JSON.stringify(user));
      return user;
    }
    return null;
  },

  logout: () => {
    localStorage.removeItem(AUTH_KEY);
  },

  getCurrentUser: (): User | null => {
    const stored = localStorage.getItem(AUTH_KEY);
    return stored ? JSON.parse(stored) : null;
  }
};
