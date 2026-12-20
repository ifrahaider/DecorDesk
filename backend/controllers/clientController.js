const Client = require("../models/Client");

// GET all clients
const getClients = async (req, res) => {
  try {
    const clients = await Client.find().sort({ createdAt: -1 });

    const formattedClients = clients.map((client) => ({
      id: client._id.toString(),
      name: client.name,
      email: client.email,
      phone: client.phone,
    }));

    res.status(200).json(formattedClients);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ADD a new client
const createClient = async (req, res) => {
  try {
    const { name, email, phone } = req.body;
    // Prevent duplicate email addresses
const existingClient = await Client.findOne({
  email: email.trim().toLowerCase(),
});

if (existingClient) {
  return res.status(409).json({
    message: "A client with this email already exists.",
  });
}

    if (!name || !email || !phone) {
      return res.status(400).json({
        message: "Name, email and phone are required.",
      });
    }

    if (!/^03[0-9]{9}$/.test(phone)) {
      return res.status(400).json({
        message: "Invalid Pakistani mobile number.",
      });
    }

    const client = await Client.create({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
    });

    res.status(201).json({
      id: client._id.toString(),
      name: client.name,
      email: client.email,
      phone: client.phone,
    });
    } catch (error) {
  if (error.code === 11000) {
    return res.status(409).json({
      message: "A client with this email already exists.",
    });
  }

  res.status(500).json({ message: error.message });
}
};

// UPDATE a client
const updateClient = async (req, res) => {
  try {
    const { name, email, phone } = req.body;

    if (!name || !email || !phone) {
      return res.status(400).json({
        message: "Name, email and phone are required.",
      });
    }

    if (!/^03[0-9]{9}$/.test(phone)) {
      return res.status(400).json({
        message: "Invalid Pakistani mobile number.",
      });
    }

    const client = await Client.findByIdAndUpdate(
      req.params.id,
      {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
      },
      { new: true, runValidators: true }
    );

    if (!client) {
      return res.status(404).json({
        message: "Client not found.",
      });
    }

    res.status(200).json({
      id: client._id.toString(),
      name: client.name,
      email: client.email,
      phone: client.phone,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE a client
const deleteClient = async (req, res) => {
  try {
    const client = await Client.findByIdAndDelete(req.params.id);

    if (!client) {
      return res.status(404).json({
        message: "Client not found.",
      });
    }

    res.status(200).json({
      message: "Client deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getClients,
  createClient,
  updateClient,
  deleteClient,
};
