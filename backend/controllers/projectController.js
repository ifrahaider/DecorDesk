
const Project = require("../models/Project");

// GET all projects
const getProjects = async (req, res) => {
  try {
    const projects = await Project.find().sort({ createdAt: -1 });

    const formattedProjects = projects.map((project) => ({
      id: project._id.toString(),
      name: project.name,
      client: project.client,
      type: project.type,
      budget: project.budget,
      status: project.status,
    }));

    res.status(200).json(formattedProjects);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ADD a new project
const createProject = async (req, res) => {
  try {
    const { name, client, type, budget, status } = req.body;

    if (!name || !client || budget === undefined || Number(budget) <= 0) {
      return res.status(400).json({
        message: "Name, client and a valid budget are required.",
      });
    }

    const project = await Project.create({
      name: name.trim(),
      client: client.trim(),
      type,
      budget: Number(budget),
      status,
    });

    res.status(201).json({
      id: project._id.toString(),
      name: project.name,
      client: project.client,
      type: project.type,
      budget: project.budget,
      status: project.status,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// UPDATE a project
const updateProject = async (req, res) => {
  try {
    const { name, client, type, budget, status } = req.body;

    if (!name || !client || budget === undefined || Number(budget) <= 0) {
      return res.status(400).json({
        message: "Name, client and a valid budget are required.",
      });
    }

    const project = await Project.findByIdAndUpdate(
      req.params.id,
      {
        name: name.trim(),
        client: client.trim(),
        type,
        budget: Number(budget),
        status,
      },
      { new: true, runValidators: true }
    );

    if (!project) {
      return res.status(404).json({ message: "Project not found." });
    }

    res.status(200).json({
      id: project._id.toString(),
      name: project.name,
      client: project.client,
      type: project.type,
      budget: project.budget,
      status: project.status,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE a project
const deleteProject = async (req, res) => {
  try {
    const project = await Project.findByIdAndDelete(req.params.id);

    if (!project) {
      return res.status(404).json({ message: "Project not found." });
    }

    res.status(200).json({
      message: "Project deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getProjects,
  createProject,
  updateProject,
  deleteProject,
};
