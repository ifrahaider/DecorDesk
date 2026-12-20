
const express = require("express");
const router = express.Router();

const {
  getClients,
  createClient,
  updateClient,
  deleteClient,
} = require("../controllers/clientController");

// Get all clients
router.get("/", getClients);

// Add a client
router.post("/", createClient);

// Update a client
router.put("/:id", updateClient);

// Delete a client
router.delete("/:id", deleteClient);

module.exports = router;
