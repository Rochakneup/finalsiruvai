import pool from "../db.js";

// ➕ Add a model (with existing brand & product)
export const addModel = async ({ brand_id, product_id, model_name }) => {
  const result = await pool.query(
    `INSERT INTO models (brand_id, product_id, model_name)
     VALUES ($1, $2, $3)
     RETURNING *`,
    [brand_id, product_id, model_name]
  );
  return result.rows[0];
};

// 📋 Get all models (joined with brand and product)
export const getModels = async () => {
  const result = await pool.query(
    `SELECT m.model_id, m.model_name, 
            b.brand_name, p.product_name
     FROM models m
     JOIN brands b ON m.brand_id = b.brand_id
     JOIN products p ON m.product_id = p.product_id
     ORDER BY b.brand_name, p.product_name, m.model_name`
  );
  return result.rows;
};
