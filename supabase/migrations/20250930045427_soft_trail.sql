/*
  # Create Affiliate Marketing Database Schema

  1. New Tables
    - `profiles` - User profile information
      - `id` (uuid, references auth.users)
      - `name` (text)
      - `email` (text)
      - `role` (enum: admin, affiliate)
      - `account_number` (text, for payouts)
      - `status` (enum: active, suspended, pending)
      - `created_at` (timestamp)

    - `affiliate_links` - Generated affiliate links
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key)
      - `product_link` (text)
      - `affiliate_code` (text, unique)
      - `clicks` (integer)
      - `created_at` (timestamp)

    - `sales` - Sales transactions
      - `id` (uuid, primary key)
      - `affiliate_id` (uuid, foreign key)
      - `product_name` (text)
      - `amount` (decimal)
      - `commission` (decimal)
      - `status` (enum: pending, confirmed, cancelled)
      - `created_at` (timestamp)

    - `payouts` - Payout requests and history
      - `id` (uuid, primary key)
      - `affiliate_id` (uuid, foreign key)
      - `amount` (decimal)
      - `status` (enum: pending, paid, rejected)
      - `created_at` (timestamp)
      - `processed_at` (timestamp, nullable)

    - `coupons` - Affiliate coupon codes
      - `id` (uuid, primary key)
      - `affiliate_id` (uuid, foreign key)
      - `code` (text, unique)
      - `discount_percent` (integer)
      - `usage_count` (integer, default 0)
      - `max_uses` (integer, nullable)
      - `created_at` (timestamp)

  2. Security
    - Enable RLS on all tables
    - Add policies for role-based access
*/

-- Create custom types
CREATE TYPE user_role AS ENUM ('admin', 'affiliate');
CREATE TYPE user_status AS ENUM ('active', 'suspended', 'pending');
CREATE TYPE sale_status AS ENUM ('pending', 'confirmed', 'cancelled');
CREATE TYPE payout_status AS ENUM ('pending', 'paid', 'rejected');

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  email text NOT NULL,
  role user_role NOT NULL DEFAULT 'affiliate',
  account_number text,
  status user_status NOT NULL DEFAULT 'pending',
  total_earnings decimal(10,2) DEFAULT 0,
  total_clicks integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Create affiliate_links table
CREATE TABLE IF NOT EXISTS affiliate_links (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  product_link text NOT NULL,
  affiliate_code text UNIQUE NOT NULL,
  clicks integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
);

-- Create sales table
CREATE TABLE IF NOT EXISTS sales (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  affiliate_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  product_name text NOT NULL,
  amount decimal(10,2) NOT NULL,
  commission decimal(10,2) NOT NULL,
  status sale_status DEFAULT 'pending',
  created_at timestamptz DEFAULT now()
);

-- Create payouts table
CREATE TABLE IF NOT EXISTS payouts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  affiliate_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  amount decimal(10,2) NOT NULL,
  status payout_status DEFAULT 'pending',
  created_at timestamptz DEFAULT now(),
  processed_at timestamptz
);

-- Create coupons table
CREATE TABLE IF NOT EXISTS coupons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  affiliate_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  code text UNIQUE NOT NULL,
  discount_percent integer NOT NULL,
  usage_count integer DEFAULT 0,
  max_uses integer,
  created_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE affiliate_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE payouts ENABLE ROW LEVEL SECURITY;
ALTER TABLE coupons ENABLE ROW LEVEL SECURITY;

-- Create policies for profiles
CREATE POLICY "Users can read own profile"
  ON profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Admins can read all profiles"
  ON profiles
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Admins can update all profiles"
  ON profiles
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Create policies for affiliate_links
CREATE POLICY "Users can manage own affiliate links"
  ON affiliate_links
  FOR ALL
  TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Admins can read all affiliate links"
  ON affiliate_links
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Create policies for sales
CREATE POLICY "Users can read own sales"
  ON sales
  FOR SELECT
  TO authenticated
  USING (affiliate_id = auth.uid());

CREATE POLICY "Admins can manage all sales"
  ON sales
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Create policies for payouts
CREATE POLICY "Users can read own payouts"
  ON payouts
  FOR SELECT
  TO authenticated
  USING (affiliate_id = auth.uid());

CREATE POLICY "Admins can manage all payouts"
  ON payouts
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Create policies for coupons
CREATE POLICY "Users can manage own coupons"
  ON coupons
  FOR ALL
  TO authenticated
  USING (affiliate_id = auth.uid());

CREATE POLICY "Admins can manage all coupons"
  ON coupons
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Create function to handle new user signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, name, email, role)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'name', 'New User'), NEW.email, 'affiliate');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for new user signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();