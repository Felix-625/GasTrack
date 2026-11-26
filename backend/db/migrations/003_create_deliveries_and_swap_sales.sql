-- Migration 003: Create supplier_deliveries and swap_sales tables
-- supplier_deliveries: stock replenishment deliveries from LPG suppliers
-- swap_sales: over-the-counter cylinder swap sales

CREATE TABLE IF NOT EXISTS supplier_deliveries (
  id SERIAL PRIMARY KEY,
  product_id INT NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  quantity INT NOT NULL CHECK (quantity > 0),
  delivery_date DATE NOT NULL DEFAULT CURRENT_DATE,
  recorded_by INT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS swap_sales (
  id SERIAL PRIMARY KEY,
  product_id INT NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  customer_id INT REFERENCES customers(id) ON DELETE SET NULL,
  quantity INT NOT NULL CHECK (quantity > 0),
  unit_price NUMERIC(10, 2) NOT NULL CHECK (unit_price > 0),
  total NUMERIC(10, 2) NOT NULL CHECK (total >= 0),
  recorded_by INT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
