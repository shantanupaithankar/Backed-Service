export interface Order {
  id?: string;
  user_id: string;
  status: 'Pending' | 'Confirmed' | 'Shipped' | 'Delivered' | 'Cancelled';
  total_price: number;
  created_at?: Date;
  updated_at?: Date;
  items?: OrderItem[];
}

export interface OrderItem {
  id?: string;
  order_id?: string;
  product_id: string;
  quantity: number;
  price: number;
  created_at?: Date;
}
