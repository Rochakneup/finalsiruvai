import express from "express";
import { createSupportController, getAllSupportController, updateSupportController } from "../controller/supportticketcontroller.js";

const router = express.Router();

router.post("/add", createSupportController);          // Add ticket
router.get("/", getAllSupportController);           // Get all tickets
router.put("/:ticket_id", updateSupportController); // Update ticket status

export default router;
