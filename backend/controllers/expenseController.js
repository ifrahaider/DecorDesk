const Expense = require("../models/Expense");
const Project = require("../models/Project");

// GET all expenses
const getExpenses = async (req, res) => {
  try {
    const expenses = await Expense.find()
      .populate("project", "name client")
      .sort({ createdAt: -1 });

    const formattedExpenses = expenses.map((expense) => ({
      id: expense._id.toString(),
      projectId: expense.project?._id.toString() || "",
      projectName: expense.project?.name || "Deleted Project",
      client: expense.project?.client || "",
      category: expense.category,
      description: expense.description,
      amount: expense.amount,
      date: expense.date,
      vendor: expense.vendor,
      notes: expense.notes,
    }));

    res.status(200).json(formattedExpenses);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ADD a new expense
const createExpense = async (req, res) => {
  try {
    const {
      projectId,
      category,
      description,
      amount,
      date,
      vendor,
      notes,
    } = req.body;

    if (
      !projectId ||
      !category?.trim() ||
      !description?.trim() ||
      amount === undefined ||
      Number(amount) <= 0
    ) {
      return res.status(400).json({
        message: "Project, category, description and a valid amount are required.",
      });
    }

    if (!date || isNaN(new Date(date).getTime())) {
      return res.status(400).json({
        message: "A valid expense date is required.",
      });
    }

    const project = await Project.findById(projectId);

    if (!project) {
      return res.status(404).json({
        message: "Selected project not found.",
      });
    }

    const expense = await Expense.create({
      project: projectId,
      category: category.trim(),
      description: description.trim(),
      amount: Number(amount),
      date: new Date(date),
      vendor: vendor?.trim() || "",
      notes: notes?.trim() || "",
    });

    res.status(201).json({
      id: expense._id.toString(),
      projectId: project._id.toString(),
      projectName: project.name,
      client: project.client,
      category: expense.category,
      description: expense.description,
      amount: expense.amount,
      date: expense.date,
      vendor: expense.vendor,
      notes: expense.notes,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// UPDATE an expense
const updateExpense = async (req, res) => {
  try {
    const {
      projectId,
      category,
      description,
      amount,
      date,
      vendor,
      notes,
    } = req.body;

    if (
      !projectId ||
      !category?.trim() ||
      !description?.trim() ||
      amount === undefined ||
      Number(amount) <= 0
    ) {
      return res.status(400).json({
        message: "Project, category, description and a valid amount are required.",
      });
    }

    if (!date || isNaN(new Date(date).getTime())) {
      return res.status(400).json({
        message: "A valid expense date is required.",
      });
    }

    const project = await Project.findById(projectId);

    if (!project) {
      return res.status(404).json({
        message: "Selected project not found.",
      });
    }

    const expense = await Expense.findByIdAndUpdate(
      req.params.id,
      {
        project: projectId,
        category: category.trim(),
        description: description.trim(),
        amount: Number(amount),
        date: new Date(date),
        vendor: vendor?.trim() || "",
        notes: notes?.trim() || "",
      },
      { new: true, runValidators: true }
    );

    if (!expense) {
      return res.status(404).json({
        message: "Expense not found.",
      });
    }

    res.status(200).json({
      id: expense._id.toString(),
      projectId: project._id.toString(),
      projectName: project.name,
      client: project.client,
      category: expense.category,
      description: expense.description,
      amount: expense.amount,
      date: expense.date,
      vendor: expense.vendor,
      notes: expense.notes,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE an expense
const deleteExpense = async (req, res) => {
  try {
    const expense = await Expense.findByIdAndDelete(req.params.id);

    if (!expense) {
      return res.status(404).json({
        message: "Expense not found.",
      });
    }

    res.status(200).json({
      message: "Expense deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getExpenses,
  createExpense,
  updateExpense,
  deleteExpense,
};