import { addModel, getModels } from "../models/modelsmodel.js";

// ➕ Add model
export const createModel = async (req, res) => {
  try {
    const { brand_id, product_id, model_name } = req.body;

    if (!brand_id || !product_id || !model_name) {
      return res.status(400).json({ error: "brand_id, product_id, and model_name are required." });
    }

    const model = await addModel({ brand_id, product_id, model_name });
    res.status(201).json(model);
  } catch (error) {
    console.error("Error creating model:", error);
    res.status(500).json({ error: "Failed to create model." });
  }
};

// 📋 Get all models
export const getAllModels = async (req, res) => {
  try {
    const models = await getModels();
    res.status(200).json(models);
  } catch (error) {
    console.error("Error fetching models:", error);
    res.status(500).json({ error: "Failed to fetch models." });
  }
};
