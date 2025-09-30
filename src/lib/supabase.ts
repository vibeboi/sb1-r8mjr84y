import { createClient } from '@supabase/supabase-js';

// Debug environment variables
console.log('Environment variables:', import.meta.env);

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables. Ensure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are set in .env');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Profile = {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'affiliate';
  account_number?: string;
  status: 'active' | 'suspended' | 'pending';
  total_earnings: number;
  total_clicks: number;
  created_at: string;
};

export type AffiliateLink = {
  id: string;
  user_id: string;
  product_link: string;
  affiliate_code: string;
  clicks: number;
  created_at: string;
};

export type Sale = {
  id: string;
  affiliate_id: string;
  product_name: string;
  amount: number;
  commission: number;
  status: 'pending' | 'confirmed' | 'cancelled';
  created_at: string;
};

export type Payout = {
  id: string;
  affiliate_id: string;
  amount: number;
  status: 'pending' | 'paid' | 'rejected';
  created_at: string;
  processed_at?: string;
};

export type Coupon = {
  id: string;
  affiliate_id: string;
  code: string;
  discount_percent: number;
  usage_count: number;
  max_uses?: number;
  created_at: string;
};