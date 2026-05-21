export interface Product {
  id?: string;
  name: string;
  description: string;
  price: number;
  category: 'Detox Kits' | 'Herbal Teas' | 'Wellness Soaps' | 'Ayurvedic Oils' | 'Sleep & Stress Relief Products';
  stock: number;
  created_at?: Date;
  updated_at?: Date;
}
