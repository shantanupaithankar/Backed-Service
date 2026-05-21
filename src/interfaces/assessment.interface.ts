export interface Assessment {
  id?: string;
  user_id: string;
  sleep_quality: string;
  stress_level: string;
  digestion_status: string;
  energy_level: string;
  daily_activity_level: string;
  water_intake: string;
  created_at?: Date;
}
