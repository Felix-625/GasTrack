-- Migration 006: Add cylinder deposit price to products and order_items
-- When an LPG order is NOT a swap, customer pays gas refill price + brand-specific cylinder deposit.
-- When an LPG order IS a swap, customer only pays gas refill price (no deposit).

ALTER TABLE products 
ADD COLUMN IF NOT EXISTS deposit_price NUMERIC(10, 2) NOT NULL DEFAULT 0.00 CHECK (deposit_price >= 0);

ALTER TABLE order_items
ADD COLUMN IF NOT EXISTS deposit_price NUMERIC(10, 2) NOT NULL DEFAULT 0.00 CHECK (deposit_price >= 0);

ALTER TABLE swap_sales
ADD COLUMN IF NOT EXISTS swap BOOLEAN NOT NULL DEFAULT true;

ALTER TABLE swap_sales
ADD COLUMN IF NOT EXISTS deposit_price NUMERIC(10, 2) NOT NULL DEFAULT 0.00 CHECK (deposit_price >= 0);

-- Set brand-specific cylinder deposit prices for existing products
UPDATE products SET deposit_price = 1400.00 WHERE brand = 'TOWNGAZ';
UPDATE products SET deposit_price = 1350.00 WHERE brand = 'M - GAZ';
UPDATE products SET deposit_price = 1450.00 WHERE brand = 'ISLAND';
UPDATE products SET deposit_price = 1700.00 WHERE brand = 'GASUL';
UPDATE products SET deposit_price = 1300.00 WHERE brand = 'SALES';
UPDATE products SET deposit_price = 800.00 WHERE brand = 'PETRON GASUL (Gasulet)';
