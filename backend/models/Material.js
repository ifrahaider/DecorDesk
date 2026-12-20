const mongoose = require("mongoose");

const materialSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      enum: [
        "Wood",
        "Tiles",
        "Paint",
        "Fabric",
        "Lighting",
        "Furniture",
        "Decor",
        "Other",
      ],
    },
    supplier: {
      type: String,
      trim: true,
      default: "",
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    quantity: {
      type: Number,
      required: true,
      min: 0,
      validate: {
        validator: Number.isInteger,
        message: "Quantity must be a whole number.",
      },
    },
    unit: {
      type: String,
      enum: [
        "Pieces",
        "Boxes",
        "Sheets",
        "Litres",
        "Metres",
        "Rolls",
        "Kg",
      ],
      default: "Pieces",
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Material", materialSchema);