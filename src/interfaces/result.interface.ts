export interface Result {
  id?: string;
  user_id: string;
  assessment_id: string;
  wellness_score: number;
  vata_percentage: number;
  pitta_percentage: number;
  kapha_percentage: number;
  lifestyle_suggestions: string[];
  created_at?: Date;
}
