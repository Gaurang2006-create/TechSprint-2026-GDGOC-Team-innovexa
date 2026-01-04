
export type RiskLevel = 'low' | 'medium' | 'high';

export type MedicalSpecialty = 
  | 'General Medicine' 
  | 'ENT' 
  | 'Cardiology' 
  | 'Orthopedics' 
  | 'Neurology' 
  | 'Gastroenterology';

export interface SpecialtyData {
  [key: string]: string | number | boolean;
}

export interface HealthMetrics {
  age: number;
  weight: number;
  height: number;
  systolicBP?: number;
  diastolicBP?: number;
  heartRate?: number;
}

export interface DiseasePrediction {
  condition: string;
  score: number; // 0-100
  riskLevel: RiskLevel;
  reasoning: string;
  advice: string[];
}

export interface HealthEntry {
  id: string;
  timestamp: number;
  specialty: MedicalSpecialty;
  metrics: HealthMetrics;
  specialtyData: SpecialtyData;
  predictions: DiseasePrediction[];
  overallSummary: string;
  holisticInsights?: string; // For cross-specialty cross-checks
}
