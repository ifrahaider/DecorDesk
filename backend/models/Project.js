
const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    client: {
      type: String,
      required: true,
      trim: true,
    },

    type: {
      type: String,
      enum: ["Residential", "Commercial"],
      default: "Residential",
    },

    budget: {
      type: Number,
      required: true,
      min: 1,
    },

    status: {
      type: String,
      enum: ["In Progress", "Under Review", "Completed"],
      default: "In Progress",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Project", projectSchema);
