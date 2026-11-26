-- Migration 005: Create performance indexes
-- Indexes for fast query filtering, sorting, and customer search under 2s

-- Indexes on orders
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders (status);
CREATE INDEX IF NOT EXISTS idx_orders_customer_id ON orders (customer_id);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_rider_id ON orders (rider_id);

-- Indexes on customers
CREATE INDEX IF NOT EXISTS idx_customers_contact_number ON customers (contact_number);
CREATE INDEX IF NOT EXISTS idx_customers_full_name_lower ON customers (LOWER(full_name));

-- Indexes on sales & deliveries for reports and dashboard lookups
CREATE INDEX IF NOT EXISTS idx_swap_sales_created_at ON swap_sales (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_supplier_deliveries_date ON supplier_deliveries (delivery_date DESC);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON order_items (order_id);
CREATE INDEX IF NOT EXISTS idx_cart_items_user_id ON cart_items (user_id);
