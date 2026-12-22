
const Approval = require("../models/Approval");
const Project = require("../models/Project");
const DesignConcept = require("../models/DesignConcept");

// GET ALL APPROVALS
const getApprovals = async (req, res) => {
  try {
    const approvals = await Approval.find().sort({ createdAt: -1 });

    res.status(200).json(approvals);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch approvals",
      error: error.message,
    });
  }
};

// CREATE APPROVAL
const createApproval = async (req, res) => {
  try {
    const {
      projectId,
      conceptId,
      clientName,
      clientEmail,
    } = req.body;

    if (!projectId || !conceptId || !clientName || !clientEmail) {
      return res.status(400).json({
        message: "Please complete all required fields.",
      });
    }

    const project = await Project.findById(projectId);
    const concept = await DesignConcept.findById(conceptId);

    if (!project) {
      return res.status(404).json({
        message: "Project not found.",
      });
    }

    if (!concept) {
      return res.status(404).json({
        message: "Design concept not found.",
      });
    }

    if (concept.projectId.toString() !== projectId) {
      return res.status(400).json({
        message: "The design concept does not belong to this project.",
      });
    }

    const approval = await Approval.create({
      projectId,
      conceptId,
      clientName,
      clientEmail,
    });

    res.status(201).json(approval);
  } catch (error) {
    res.status(400).json({
      message: "Failed to create approval",
      error: error.message,
    });
  }
};

// UPDATE APPROVAL
const updateApproval = async (req, res) => {
  try {
    const { status, feedback } = req.body;

    const approval = await Approval.findByIdAndUpdate(
      req.params.id,
      { status, feedback },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!approval) {
      return res.status(404).json({
        message: "Approval not found.",
      });
    }

    res.status(200).json(approval);
  } catch (error) {
    res.status(400).json({
      message: "Failed to update approval",
      error: error.message,
    });
  }
};

// DELETE APPROVAL
const deleteApproval = async (req, res) => {
  try {
    const approval = await Approval.findByIdAndDelete(req.params.id);

    if (!approval) {
      return res.status(404).json({
        message: "Approval not found.",
      });
    }

    res.status(200).json({
      message: "Approval deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete approval",
      error: error.message,
    });
  }
};

module.exports = {
  getApprovals,
  createApproval,
  updateApproval,
  deleteApproval,
};
