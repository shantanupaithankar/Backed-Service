export interface Profile {
  id?: string;
  user_id: string;
  name: string;
  age: number;
  gender: string;
  lifestyle_type: 'Student' | 'Working Professional' | 'Founder' | 'Homemaker';
  wellness_goal: 'Stress' | 'Sleep' | 'Digestion' | 'Weight' | 'Detox' | 'Energy';
  created_at?: Date;
  updated_at?: Date;
}
