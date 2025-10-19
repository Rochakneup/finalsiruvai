import { createSupportTicket, getSupportTickets, updateSupportTicket } from "../models/supportticket.js";

// ➕ Create ticket
export const createSupportController = async (req, res) => {
  try {
    const ticket = await createSupportTicket(req.body);
    res.status(201).json(ticket);
  } catch (error) {
    console.error("Error creating ticket:", error);
    res.status(500).json({ error: "Failed to create support ticket." });
  }
};

// 📋 Get all tickets
export const getAllSupportController = async (req, res) => {
  try {
    const tickets = await getSupportTickets();
    res.status(200).json(tickets);
  } catch (error) {
    console.error("Error fetching tickets:", error);
    res.status(500).json({ error: "Failed to fetch support tickets." });
  }
};

// 🔁 Update ticket status
export const updateSupportController = async (req, res) => {
  try {
    const { ticket_id } = req.params;
    const { status, resolved_remarks, resolved_by } = req.body;

    if (!status || !resolved_by) {
      return res.status(400).json({ error: "Status and resolved_by are required." });
    }

    const updated = await updateSupportTicket(ticket_id, status, resolved_remarks, resolved_by);
    res.status(200).json(updated);
  } catch (error) {
    console.error("Error updating ticket:", error);
    res.status(500).json({ error: "Failed to update support ticket." });
  }
};
