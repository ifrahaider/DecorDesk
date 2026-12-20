
const mongoose = require("mongoose");
const DesignConcept = require("../models/DesignConcept");
const Project = require("../models/Project");

// GET all design concepts
const getDesignConcepts = async (req, res) => {
  try {
    const concepts = await DesignConcept.find().sort({
      createdAt: -1,
    });

    res.status(200).json(
      concepts.map((concept) => ({
        id: concept._id,
        projectId: concept.projectId,
        title: concept.title,
        style: concept.style,
        description: concept.description,
        image: concept.image,
        updatedAt: concept.updatedAt,
      }))
    );
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// CREATE a design concept
const createDesignConcept = async (req, res) => {
  try {
    const { projectId, title, style, description, image } = req.body;

    if (!projectId || !mongoose.Types.ObjectId.isValid(projectId)) {
      return res.status(400).json({
        message: "A valid project is required.",
      });
    }

    if (!title?.trim() || !style?.trim()) {
      return res.status(400).json({
        message: "Title and style are required.",
      });
    }

    const projectExists = await Project.findById(projectId);

    if (!projectExists) {
      return res.status(404).json({
        message: "Project not found.",
      });
    }

    const concept = await DesignConcept.create({
      projectId,
      title: title.trim(),
      style: style.trim(),
      description: description || "",
      image: image || "",
    });

    res.status(201).json(concept);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// UPDATE a design concept
const updateDesignConcept = async (req, res) => {
  try {
    const { id } = req.params;
    const { projectId, title, style, description, image } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid concept ID.",
      });
    }

    if (!projectId || !mongoose.Types.ObjectId.isValid(projectId)) {
      return res.status(400).json({
        message: "A valid project is required.",
      });
    }

    if (!title?.trim() || !style?.trim()) {
      return res.status(400).json({
        message: "Title and style are required.",
      });
    }

    const projectExists = await Project.findById(projectId);

    if (!projectExists) {
      return res.status(404).json({
        message: "Project not found.",
      });
    }

    const concept = await DesignConcept.findByIdAndUpdate(
      id,
      {
        projectId,
        title: title.trim(),
        style: style.trim(),
        description: description || "",
        image: image || "",
      },
      { new: true, runValidators: true }
    );

    if (!concept) {
      return res.status(404).json({
        message: "Design concept not found.",
      });
    }

    res.status(200).json(concept);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE a design concept
const deleteDesignConcept = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid concept ID.",
      });
    }

    const concept = await DesignConcept.findByIdAndDelete(id);

    if (!concept) {
      return res.status(404).json({
        message: "Design concept not found.",
      });
    }

    res.status(200).json({
      message: "Design concept deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getDesignConcepts,
  createDesignConcept,
  updateDesignConcept,
  deleteDesignConcept,
};
