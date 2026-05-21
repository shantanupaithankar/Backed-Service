export interface User {
  id?: string;
  email: string;
  password?: string;
  user_type?: 'user' | 'admin';
  created_at?: Date;
  updated_at?: Date;
}
