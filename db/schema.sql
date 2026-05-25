-- Coffee Shop Database Schema for Supabase
-- Jalankan SQL ini di Supabase SQL Editor

-- 1. Menu Items
CREATE TABLE menu_items (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('Kopi', 'Non-Kopi', 'Makanan')),
  price INTEGER NOT NULL CHECK (price > 0),
  stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Orders
CREATE TABLE orders (
  id BIGSERIAL PRIMARY KEY,
  total INTEGER NOT NULL CHECK (total > 0),
  method TEXT NOT NULL CHECK (method IN ('cash', 'qris')),
  cash_amount INTEGER DEFAULT 0,
  cashier_id UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Order Items
CREATE TABLE order_items (
  id BIGSERIAL PRIMARY KEY,
  order_id BIGINT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  menu_item_id BIGINT REFERENCES menu_items(id),
  name TEXT NOT NULL,
  price INTEGER NOT NULL,
  qty INTEGER NOT NULL CHECK (qty > 0),
  category TEXT NOT NULL
);

-- Indexes for performance
CREATE INDEX idx_orders_created_at ON orders(created_at DESC);
CREATE INDEX idx_orders_cashier_id ON orders(cashier_id);
CREATE INDEX idx_order_items_order_id ON order_items(order_id);
CREATE INDEX idx_menu_items_category ON menu_items(category);

-- Enable Row Level Security
ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

-- RLS Policies: semua authenticated users bisa read/write menu_items
CREATE POLICY "Authenticated users can read menu_items"
  ON menu_items FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert menu_items"
  ON menu_items FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update menu_items"
  ON menu_items FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete menu_items"
  ON menu_items FOR DELETE
  TO authenticated
  USING (true);

-- RLS Policies: orders
CREATE POLICY "Authenticated users can read orders"
  ON orders FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert orders"
  ON orders FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- RLS Policies: order_items
CREATE POLICY "Authenticated users can read order_items"
  ON order_items FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert order_items"
  ON order_items FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- Seed data: default menu items
INSERT INTO menu_items (name, category, price, stock) VALUES
  ('Espresso', 'Kopi', 25000, 50),
  ('Cappuccino', 'Kopi', 35000, 40),
  ('Iced Americano', 'Kopi', 30000, 35),
  ('Hot Latte', 'Kopi', 32000, 30),
  ('Matcha Latte', 'Non-Kopi', 38000, 25),
  ('Chocolate', 'Non-Kopi', 30000, 45),
  ('Lemon Tea', 'Non-Kopi', 15000, 60),
  ('Croissant', 'Makanan', 18000, 15),
  ('Brownies', 'Makanan', 20000, 20),
  ('Cheesecake', 'Makanan', 28000, 10);
