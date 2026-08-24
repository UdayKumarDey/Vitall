export type UserRole = 'customer' | 'hospital_staff' | 'vitalbytes_staff';

export interface User {
  id: string;
  email: string;
  role: UserRole;
  fullName: string;
  phone?: string;
  avatarUrl?: string;
  isVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Hospital {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  phone: string;
  email: string;
  licenseNumber: string;
  verificationStatus: 'pending' | 'approved' | 'rejected';
  logoUrl?: string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Doctor {
  id: string;
  hospitalId: string;
  userId?: string;
  fullName: string;
  specialty: string;
  qualification: string;
  experienceYears: number;
  consultationFee: number;
  availableSlots: TimeSlot[];
  bio?: string;
  avatarUrl?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface TimeSlot {
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  isAvailable: boolean;
}

export interface SymptomInput {
  symptoms: string[];
  duration: string;
  severity: 'mild' | 'moderate' | 'severe';
  relevantHistory: string[];
  freeTextNotes?: string;
}

export interface AIAssessmentOutput {
  possibleConditions: Array<{
    name: string;
    likelihood: 'low' | 'medium' | 'high';
    description: string;
  }>;
  precautions: string[];
  initialGuidance: string[];
  dietPlan: {
    recommended: string[];
    avoid: string[];
    mealSuggestions: Array<{
      meal: string;
      foods: string[];
    }>;
  };
  urgency: 'low' | 'medium' | 'see-a-doctor-soon' | 'seek-immediate-care';
  redFlags: string[];
}

export interface Assessment {
  id: string;
  userId: string;
  symptomsInput: SymptomInput;
  aiOutput: AIAssessmentOutput;
  urgency: AIAssessmentOutput['urgency'];
  createdAt: Date;
}

export interface Appointment {
  id: string;
  userId: string;
  doctorId: string;
  hospitalId: string;
  slot: {
    date: string;
    startTime: string;
    endTime: string;
  };
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed' | 'no-show';
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Prescription {
  id: string;
  appointmentId: string;
  fileUrl: string;
  uploadedBy: string;
  createdAt: Date;
}

export interface MedicalReport {
  id: string;
  appointmentId: string;
  fileUrl: string;
  uploadedBy: string;
  reportType: 'lab' | 'imaging' | 'discharge' | 'other';
  createdAt: Date;
}

export interface AdvisorChat {
  id: string;
  userId: string;
  advisorId?: string;
  status: 'waiting' | 'active' | 'closed';
  messages: ChatMessage[];
  createdAt: Date;
  updatedAt: Date;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderRole: UserRole;
  content: string;
  timestamp: Date;
}

export interface DashboardData {
  assessments: Assessment[];
  appointments: Appointment[];
  prescriptions: Prescription[];
  reports: MedicalReport[];
  activeChat?: AdvisorChat;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface DoctorSearchFilters {
  specialty?: string;
  city?: string;
  state?: string;
  minFee?: number;
  maxFee?: number;
  availableDate?: string;
}

export interface HospitalApprovalRequest {
  hospitalId: string;
  action: 'approve' | 'reject';
  reason?: string;
}