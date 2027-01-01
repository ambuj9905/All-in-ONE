export type Role = "customer" | "admin";

export interface User {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: Role;
  provider: string;
  email_verified?: number;
  phone_verified?: number;
  avatar?: string;
  created_at: string;
}

export interface Review {
  id: number;
  product_id: number;
  user_id: number;
  name: string;
  rating: number;
  title: string;
  body: string;
  status: string;
  created_at: string;
}

export interface Notification {
  id: number;
  user_id: number;
  title: string;
  body: string;
  link: string;
  read_at: string;
  created_at: string;
}

export interface RefundRequest {
  id: number;
  order_id: number;
  order_number: string;
  user_id: number | null;
  name: string;
  email: string;
  phone: string;
  kind: string;
  reason: string;
  details: string;
  status: string;
  admin_note: string;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string;
  image: string;
  sort_order: number;
  product_count?: number;
}

export interface Product {
  id: number;
  name: string;
  slug: string;
  category_id: number;
  category_name?: string;
  category_slug?: string;
  short_description: string;
  description: string;
  price: number;
  price_max: number;
  mrp: number;
  moq: number;
  stock?: number | null;
  images: string[];
  is_new: number;
  is_featured: number;
  in_stock: number;
  badge: string;
  created_at: string;
}

export interface Banner {
  id: number;
  title: string;
  subtitle: string;
  button_text: string;
  button_link: string;
  image: string;
  active: number;
  sort_order: number;
}

export interface Enquiry {
  id: number;
  name: string;
  email: string;
  phone: string;
  company: string;
  product_id: number | null;
  product_name?: string | null;
  message: string;
  type: string;
  status: string;
  created_at: string;
}

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number | null;
  product_name: string;
  price: number;
  quantity: number;
  image: string;
}

export interface Order {
  id: number;
  order_number: string;
  user_id: number | null;
  customer_name: string;
  email: string;
  phone: string;
  company: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  notes: string;
  subtotal: number;
  shipping: number;
  total: number;
  status: string;
  payment_method: string;
  payment_status: string;
  razorpay_order_id: string;
  razorpay_payment_id: string;
  paid_at: string;
  tax_rate: number;
  courier_name: string;
  tracking_number: string;
  tracking_url: string;
  courier_updated_at: string;
  confirmation_email_at: string;
  admin_alert_at: string;
  shipped_email_at: string;
  created_at: string;
  items?: OrderItem[];
}
