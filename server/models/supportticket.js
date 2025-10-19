import pool from "../db.js";

// ➕ Create a support ticket
export const createSupportTicket = async ({
  sale_id,
  customer_id,
  model_id,
  issue_description,
  status = 'pending',
  assigned_to,
  resolved_by,
  resolved_remarks,
  resolved_at
}) => {
  const result = await pool.query(
    `INSERT INTO support (
       sale_id, customer_id, model_id, issue_description, status,
       assigned_to, resolved_by, resolved_remarks, created_at, resolved_at
     ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,NOW(),$9)
     RETURNING *`,
    [
      sale_id, customer_id, model_id, issue_description, status,
      assigned_to, resolved_by, resolved_remarks, resolved_at
    ]
  );

  return result.rows[0];
};

// 📋 Get all tickets
export const getSupportTickets = async () => {
  const result = await pool.query(`
    SELECT t.*,
           c.name AS customer_name,
           m.model_name,
           b.brand_name,
           p.product_name,
           u1.full_name AS assigned_name,
           u2.full_name AS resolved_name
    FROM support t
    LEFT JOIN customers c ON t.customer_id = c.customer_id
    LEFT JOIN models m ON t.model_id = m.model_id
    LEFT JOIN brands b ON m.brand_id = b.brand_id
    LEFT JOIN products p ON m.product_id = p.product_id
    LEFT JOIN users u1 ON t.assigned_to = u1.user_id
    LEFT JOIN users u2 ON t.resolved_by = u2.user_id
    ORDER BY t.created_at DESC
  `);

  return result.rows;
};

// ✅ Update ticket status and resolved remarks
export const updateSupportTicket = async (ticket_id, status, resolved_remarks, resolved_by) => {
  const result = await pool.query(
    `UPDATE support
     SET status = $1,
         resolved_remarks = $2,
         resolved_by = $3,
         resolved_at = NOW()
     WHERE support_id = $4
     RETURNING *`,
    [status, resolved_remarks, resolved_by, ticket_id]
  );

  return result.rows[0];
};
