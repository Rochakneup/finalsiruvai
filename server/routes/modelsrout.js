import express from "express";
import { createModel, getAllModels } from "../controller/modelscontroller.js";

const router = express.Router();

router.post("/add", createModel);
router.get("/", getAllModels);

export default router;
