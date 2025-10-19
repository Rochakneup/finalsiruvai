import pool from "../db.js";

// ➕ Add a new product
export const addProduct = async ({ product_name }) => {
  const result = await pool.query(
    `INSERT INTO products (product_name)
     VALUES ($1)
     ON CONFLICT (product_name) DO UPDATE SET product_name = EXCLUDED.product_name
     RETURNING *`,
    [product_name]
  );
  return result.rows[0];
};

// 📋 Get all products
export const getProducts = async () => {
  const result = await pool.query(
    `SELECT * FROM products ORDER BY product_name ASC`
  );
  return result.rows;
};
