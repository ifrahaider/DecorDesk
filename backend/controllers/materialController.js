
const Material = require("../models/Material");

// GET all materials
const getMaterials = async (req, res) => {
  try {
    const materials = await Material.find().sort({ createdAt: -1 });

    const formattedMaterials = materials.map((material) => ({
      id: material._id.toString(),
      name: material.name,
      category: material.category,
      supplier: material.supplier,
      price: material.price,
      quantity: material.quantity,
      unit: material.unit,
      description: material.description,
    }));

    res.status(200).json(formattedMaterials);
  } catch (error) {
    res.status(500).json({
      message: "Could not retrieve materials.",
      error: error.message,
    });
  }
};

// CREATE material
const createMaterial = async (req, res) => {
  try {
    const {
      name,
      category,
      supplier,
      price,
      quantity,
      unit,
      description,
    } = req.body;

    if (
      !name?.trim() ||
      !category ||
      price === undefined ||
      price === "" ||
      quantity === undefined ||
      quantity === ""
    ) {
      return res.status(400).json({
        message: "Please provide all required material details.",
      });
    }

    const material = await Material.create({
      name: name.trim(),
      category,
      supplier: supplier || "",
      price: Number(price),
      quantity: Number(quantity),
      unit: unit || "Pieces",
      description: description || "",
    });

    res.status(201).json({
      id: material._id.toString(),
      name: material.name,
      category: material.category,
      supplier: material.supplier,
      price: material.price,
      quantity: material.quantity,
      unit: material.unit,
      description: material.description,
    });
  } catch (error) {
    res.status(400).json({
      message: "Could not create material.",
      error: error.message,
    });
  }
};

// UPDATE material
const updateMaterial = async (req, res) => {
  try {
    const updatedMaterial = await Material.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!updatedMaterial) {
      return res.status(404).json({
        message: "Material not found.",
      });
    }

    res.status(200).json({
      id: updatedMaterial._id.toString(),
      name: updatedMaterial.name,
      category: updatedMaterial.category,
      supplier: updatedMaterial.supplier,
      price: updatedMaterial.price,
      quantity: updatedMaterial.quantity,
      unit: updatedMaterial.unit,
      description: updatedMaterial.description,
    });
  } catch (error) {
    res.status(400).json({
      message: "Could not update material.",
      error: error.message,
    });
  }
};

// DELETE material
const deleteMaterial = async (req, res) => {
  try {
    const material = await Material.findByIdAndDelete(req.params.id);

    if (!material) {
      return res.status(404).json({
        message: "Material not found.",
      });
    }

    res.status(200).json({
      message: "Material deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({
      message: "Could not delete material.",
      error: error.message,
    });
  }
};

module.exports = {
  getMaterials,
  createMaterial,
  updateMaterial,
  deleteMaterial,
};
