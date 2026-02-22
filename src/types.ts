export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
}

export interface InterviewSession {
  id: string;
  messages: Message[];
  status: 'active' | 'completed';
  createdAt: number;
  updatedAt: number;
}

export interface MedicalContext {
  source: string;
  content: string;
  relevanceScore: number;
}

export interface DoctorReport {
  id: string;
  sessionId: string;
  summary: string;
  symptoms: string[];
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  recommendations: string[];
  medicalContext?: MedicalContext[];
  createdAt: number;
}
