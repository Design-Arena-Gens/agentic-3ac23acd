export interface Message {
  id: string;
  role: 'assistant' | 'user';
  content: string;
  timestamp: number;
}

export interface GardenProfile {
  gardenStyle: string[];
  plantPreferences: string[];
  usagePatterns: string[];
  desiredFeels: string[];
  spaceSize?: string;
  sunExposure?: string;
  climate?: string;
  maintenance?: string;
  budget?: string;
  timeline?: string;
  specialFeatures?: string[];
}

export interface QuestionContext {
  topic: 'style' | 'plants' | 'usage' | 'feelings' | 'details' | 'summary';
  askedQuestions: string[];
  needsMoreInfo: string[];
}
