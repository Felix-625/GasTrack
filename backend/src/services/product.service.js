/**
 * Product Service.
 * Business logic and parameterized SQL for LPG product catalog and photo management.
 */
const db = require('../config/db');
const ApiError = require('../utils/apiError');
const { uploadToCloudinary, isCloudinaryConfigured } = require('../config/cloudinary');

/**
 * Get all products.
 * Customers/public see only listed products with an `in_stock` boolean flag.
 * Staff and owner see all products with detailed stock quantities.
 * @param {string|null} role - The authenticated user's role ('owner', 'staff', 'customer', or null)
 */
const getAllProducts = async (role) => {
  const isPrivileged = role === 'owner' || role === 'staff';

  if (isPrivileged) {
    const result = await db.query(
      `SELECT 
        p.id, 
        p.brand, 
        p.size, 
        p.price, 
        p.deposit_price,
        p.photo_url, 
        p.is_listed, 
        p.min_stock, 
        COALESCE(i.full_qty, 0) AS full_qty, 
        COALESCE(i.empty_qty, 0) AS empty_qty, 
        (COALESCE(i.full_qty, 0) > 0) AS in_stock,
        (COALESCE(i.full_qty, 0) < p.min_stock) AS low_stock
       FROM products p
       LEFT JOIN inventory i ON p.id = i.product_id
       ORDER BY p.id ASC`
    );
    return result.rows;
  }

  // Public / Customer view
  const result = await db.query(
    `SELECT 
      p.id, 
      p.brand, 
      p.size, 
      p.price, 
      p.deposit_price,
      p.photo_url, 
      (COALESCE(i.full_qty, 0) > 0) AS in_stock
     FROM products p
     LEFT JOIN inventory i ON p.id = i.product_id
     WHERE p.is_listed = true
     ORDER BY p.id ASC`
  );
  return result.rows;
};

/**
 * Get a single product by ID.
 * @param {number} id 
 * @param {string|null} role 
 */
const getProductById = async (id, role) => {
  const isPrivileged = role === 'owner' || role === 'staff';

  if (isPrivileged) {
    const result = await db.query(
      `SELECT 
        p.id, 
        p.brand, 
        p.size, 
        p.price, 
        p.deposit_price,
        p.photo_url, 
        p.is_listed, 
        p.min_stock, 
        COALESCE(i.full_qty, 0) AS full_qty, 
        COALESCE(i.empty_qty, 0) AS empty_qty, 
        (COALESCE(i.full_qty, 0) > 0) AS in_stock,
        (COALESCE(i.full_qty, 0) < p.min_stock) AS low_stock
       FROM products p
       LEFT JOIN inventory i ON p.id = i.product_id
       WHERE p.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      throw ApiError.notFound(`Product with ID ${id} not found`);
    }

    return result.rows[0];
  }

  // Public / Customer view
  const result = await db.query(
    `SELECT 
      p.id, 
      p.brand, 
      p.size, 
      p.price, 
      p.deposit_price,
      p.photo_url, 
      (COALESCE(i.full_qty, 0) > 0) AS in_stock
     FROM products p
     LEFT JOIN inventory i ON p.id = i.product_id
     WHERE p.id = $1 AND p.is_listed = true`,
    [id]
  );

  if (result.rows.length === 0) {
    throw ApiError.notFound(`Product with ID ${id} not found`);
  }

  return result.rows[0];
};

/**
 * Create a new product and initialize its inventory row inside a transaction.
 * @param {Object} data - Product details
 * @param {Object|null} file - Uploaded Multer file
 */
const createProduct = async (data, file) => {
  const { brand, size, price, deposit_price = 0, min_stock = 5, is_listed = true } = data;
  
  let photo_url = null;
  if (file && file.buffer) {
    if (isCloudinaryConfigured()) {
      const uploadRes = await uploadToCloudinary(file.buffer);
      photo_url = uploadRes.secure_url;
    }
  } else if (data.photo_url) {
    photo_url = data.photo_url;
  }

  // Check for duplicate brand and size
  const existing = await db.query(
    'SELECT id FROM products WHERE LOWER(brand) = LOWER($1) AND LOWER(size) = LOWER($2)',
    [brand, size]
  );
  if (existing.rows.length > 0) {
    throw ApiError.conflict('A product with this brand and size already exists');
  }

  const client = await db.getClient();
  try {
    await client.query('BEGIN');

    // Insert into products
    const productRes = await client.query(
      `INSERT INTO products (brand, size, price, deposit_price, photo_url, is_listed, min_stock)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [brand, size, price, deposit_price, photo_url, is_listed, min_stock]
    );
    const product = productRes.rows[0];

    // Initialize inventory record with zero cylinders
    await client.query(
      `INSERT INTO inventory (product_id, full_qty, empty_qty)
       VALUES ($1, 0, 0)`,
      [product.id]
    );

    await client.query('COMMIT');

    return {
      ...product,
      full_qty: 0,
      empty_qty: 0,
      in_stock: false,
      low_stock: min_stock > 0,
    };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

/**
 * Update product details and optionally replace its photo.
 * @param {number} id 
 * @param {Object} data 
 * @param {Object|null} file 
 */
const updateProduct = async (id, data, file) => {
  // Check if product exists
  const existingRes = await db.query('SELECT * FROM products WHERE id = $1', [id]);
  if (existingRes.rows.length === 0) {
    throw ApiError.notFound(`Product with ID ${id} not found`);
  }
  const current = existingRes.rows[0];

  const brand = data.brand !== undefined ? data.brand : current.brand;
  const size = data.size !== undefined ? data.size : current.size;
  const price = data.price !== undefined ? data.price : current.price;
  const deposit_price = data.deposit_price !== undefined ? data.deposit_price : current.deposit_price;
  const min_stock = data.min_stock !== undefined ? data.min_stock : current.min_stock;
  const is_listed = data.is_listed !== undefined ? data.is_listed : current.is_listed;
  
  let photo_url = current.photo_url;
  if (file && file.buffer) {
    if (isCloudinaryConfigured()) {
      const uploadRes = await uploadToCloudinary(file.buffer);
      photo_url = uploadRes.secure_url;
    }
  } else if (data.photo_url !== undefined) {
    photo_url = data.photo_url;
  }

  // Check unique constraint violation if brand or size changed
  if (brand !== current.brand || size !== current.size) {
    const duplicate = await db.query(
      'SELECT id FROM products WHERE LOWER(brand) = LOWER($1) AND LOWER(size) = LOWER($2) AND id != $3',
      [brand, size, id]
    );
    if (duplicate.rows.length > 0) {
      throw ApiError.conflict('A product with this brand and size already exists');
    }
  }

  const updateRes = await db.query(
    `UPDATE products 
     SET brand = $1, size = $2, price = $3, deposit_price = $4, min_stock = $5, is_listed = $6, photo_url = $7
     WHERE id = $8
     RETURNING *`,
    [brand, size, price, deposit_price, min_stock, is_listed, photo_url, id]
  );

  return updateRes.rows[0];
};

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
};
