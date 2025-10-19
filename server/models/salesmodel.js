  import pool from "../db.js";

  // ➕ Create a sale
  export const createSale = async ({
    bill_no,
    sale_date,
    customer_id,
    model_id,
    serial_no,
    quantity,
    unit_price,
    subtotal,
    warranty_no,
    warranty_start,
    warranty_end,
    warranty_image
  }) => {
    const result = await pool.query(
      `INSERT INTO sales (
        bill_no, sale_date, customer_id, model_id, serial_no,
        quantity, unit_price, subtotal, warranty_no, warranty_start, warranty_end, warranty_image
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
      RETURNING *`,
      [
        bill_no, sale_date, customer_id, model_id, serial_no,
        quantity, unit_price, subtotal, warranty_no, warranty_start, warranty_end, warranty_image
      ]
    );

    return result.rows[0];
  };

  // 📋 Get all sales with joined info
  export const getSales = async () => {
    const result = await pool.query(`
      SELECT s.*, 
            c.name AS customer_name,
            m.model_name,
            b.brand_name,
            p.product_name
      FROM sales s
      JOIN customers c ON s.customer_id = c.customer_id
      LEFT JOIN models m ON s.model_id = m.model_id
      LEFT JOIN brands b ON m.brand_id = b.brand_id
      LEFT JOIN products p ON m.product_id = p.product_id
      ORDER BY s.sale_date DESC
    `);

    return result.rows;
  };
