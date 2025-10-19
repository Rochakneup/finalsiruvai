import { addProduct, getProducts } from "../models/productModel.js";

// ➕ Add a new product
export const createProduct = async (req, res) => {
  try {
    const { product_name } = req.body;

    if (!product_name) {
      return res.status(400).json({ error: "Product name is required." });
    }

    const product = await addProduct({ product_name });
    res.status(201).json(product);
  } catch (error) {
    console.error("Error creating product:", error);
    res.status(500).json({ error: "Failed to create product." });
  }
};

// 📋 Get all products
export const getAllProducts = async (req, res) => {
  try {
    const products = await getProducts();
    res.status(200).json(products);
  } catch (error) {
    console.error("Error fetching products:", error);
    res.status(500).json({ error: "Failed to fetch products." });
  }
};
