-- Migration 002: Create products and inventory tables
-- Products catalogue of LPG cylinders
-- Inventory tracks full and empty cylinder stock per product

CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY,
  brand VARCHAR(50) NOT NULL,
  size VARCHAR(20) NOT NULL,
  price NUMERIC(10, 2) NOT NULL CHECK (price > 0),
  photo_url VARCHAR(255),
  is_listed BOOLEAN NOT NULL DEFAULT true,
  min_stock INT NOT NULL DEFAULT 5 CHECK (min_stock >= 0),
  CONSTRAINT uq_products_brand_size UNIQUE (brand, size)
);

CREATE TABLE IF NOT EXISTS inventory (
  product_id INT PRIMARY KEY REFERENCES products(id) ON DELETE CASCADE,
  full_qty INT NOT NULL DEFAULT 0 CHECK (full_qty >= 0),
  empty_qty INT NOT NULL DEFAULT 0 CHECK (empty_qty >= 0)
);
