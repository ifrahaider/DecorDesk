
const mongoose = require("mongoose");

const approvalSchema = new mongoose.Schema(
  {
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
    },

    conceptId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "DesignConcept",
      required: true,
    },

    clientName: {
      type: String,
      required: true,
      trim: true,
    },

    clientEmail: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },

    status: {
      type: String,
      enum: ["Pending", "Approved", "Changes Requested"],
      default: "Pending",
    },

    // Feedback submitted by the client
    feedback: {
      type: String,
      trim: true,
      default: "",
    },

    // Response submitted by the admin
    adminResponse: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Approval", approvalSchema);
