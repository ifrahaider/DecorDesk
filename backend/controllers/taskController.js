const Task = require("../models/Task");

// GET ALL TASKS
const getTasks = async (req, res) => {
  try {
    const tasks = await Task.find().sort({ createdAt: -1 });

    res.status(200).json(
      tasks.map((task) => ({
        id: task._id,
        title: task.title,
        project: task.project,
        assignedTo: task.assignedTo,
        dueDate: task.dueDate.toISOString().split("T")[0],
        priority: task.priority,
        status: task.status,
      }))
    );
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch tasks",
      error: error.message,
    });
  }
};

// CREATE TASK
const createTask = async (req, res) => {
  try {
    const {
      title,
      project,
      assignedTo,
      dueDate,
      priority,
      status,
    } = req.body;

    if (!title || !project || !assignedTo || !dueDate) {
      return res.status(400).json({
        message: "Please complete all required fields.",
      });
    }

    const task = await Task.create({
      title,
      project,
      assignedTo,
      dueDate,
      priority,
      status,
    });

    res.status(201).json({
      id: task._id,
      title: task.title,
      project: task.project,
      assignedTo: task.assignedTo,
      dueDate: task.dueDate.toISOString().split("T")[0],
      priority: task.priority,
      status: task.status,
    });
  } catch (error) {
    res.status(400).json({
      message: "Failed to create task",
      error: error.message,
    });
  }
};

// UPDATE TASK
const updateTask = async (req, res) => {
  try {
    const task = await Task.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!task) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    res.status(200).json({
      id: task._id,
      title: task.title,
      project: task.project,
      assignedTo: task.assignedTo,
      dueDate: task.dueDate.toISOString().split("T")[0],
      priority: task.priority,
      status: task.status,
    });
  } catch (error) {
    res.status(400).json({
      message: "Failed to update task",
      error: error.message,
    });
  }
};

// DELETE TASK
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);

    if (!task) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    res.status(200).json({
      message: "Task deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete task",
      error: error.message,
    });
  }
};

module.exports = {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
};
