export type PlantAnalysis = {
  healthScore: number;
  nextWateringDays: number;
  advice: string;
};

export type AnalysisFormState = {
  status: 'idle' | 'ok' | 'error';
  log?: string;
  analysis?: PlantAnalysis;
  error?: string;
  submittedAt?: number;
};

export const initialAnalysisState: AnalysisFormState = { status: 'idle' };
