import { createSale, getSales } from "../models/salesModel.js";

// ➕ Create sale
export const createSaleController = async (req, res) => {
  try {
    console.log("Request body:", req.body);
    console.log("Request file:", req.file);

    // Get the uploaded file path if exists
    const warranty_image = req.file ? req.file.path : null;

    // Extract and validate required fields
    const {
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
      warranty_end
    } = req.body;

    // Validate required fields
    if (!bill_no || !sale_date || !customer_id) {
      return res.status(400).json({ 
        error: "Missing required fields: bill_no, sale_date, and customer_id are required" 
      });
    }

    const saleData = {
      bill_no,
      sale_date,
      customer_id: parseInt(customer_id),
      model_id: model_id ? parseInt(model_id) : null,
      serial_no: serial_no || null,
      quantity: quantity ? parseInt(quantity) : 1,
      unit_price: unit_price ? parseFloat(unit_price) : 0,
      subtotal: subtotal ? parseFloat(subtotal) : 0,
      warranty_no: warranty_no || null,
      warranty_start: warranty_start || null,
      warranty_end: warranty_end || null,
      warranty_image
    };

    const sale = await createSale(saleData);
    res.status(201).json(sale);
  } catch (error) {
    console.error("Error creating sale:", error);
    res.status(500).json({ error: "Failed to create sale.", details: error.message });
  }
};

// 📋 Get all sales
export const getAllSales = async (req, res) => {
  try {
    const sales = await getSales();
    res.status(200).json(sales);
  } catch (error) {
    console.error("Error fetching sales:", error);
    res.status(500).json({ error: "Failed to fetch sales." });
  }
};