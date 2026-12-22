
"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import {
  Wallet,
  TrendingDown,
  PiggyBank,
  ReceiptText,
  Search,
  Plus,
  Pencil,
  Trash2,
  X,
} from "lucide-react";

const EXPENSES_API = "http://localhost:5000/api/expenses";
const PROJECTS_API = "http://localhost:5000/api/projects";

const initialForm = {
  projectId: "",
  category: "Furniture",
  description: "",
  amount: "",
  date: new Date().toLocaleDateString("en-CA"),
  vendor: "",
  notes: "",
};

const categories = [
  "Furniture",
  "Lighting",
  "Wood",
  "Tiles",
  "Paint",
  "Fabric",
  "Decor",
  "Labor",
  "Electrical",
  "Plumbing",
  "Other",
];

export default function Budget() {
  const [expenses, setExpenses] = useState([]);
  const [projects, setProjects] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");

  const [showModal, setShowModal] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  const [formData, setFormData] = useState(initialForm);

  // CURRENCY FORMAT
  const formatCurrency = (amount) =>
    `Rs. ${Number(amount || 0).toLocaleString("en-PK", {
      maximumFractionDigits: 2,
    })}`;

  // LOAD PROJECTS AND EXPENSES
  const loadData = useCallback(async () => {
    try {
      const [projectsResponse, expensesResponse] = await Promise.all([
        fetch(PROJECTS_API, { cache: "no-store" }),
        fetch(EXPENSES_API, { cache: "no-store" }),
      ]);

      if (!projectsResponse.ok || !expensesResponse.ok) {
        throw new Error("Could not retrieve budget data.");
      }

      const projectsData = await projectsResponse.json();
      const expensesData = await expensesResponse.json();

      setProjects(Array.isArray(projectsData) ? projectsData : []);
      setExpenses(Array.isArray(expensesData) ? expensesData : []);
    } catch (error) {
      console.error("Error loading budget data:", error);
      alert("Could not connect to Budget API. Check your backend.");
    } finally {
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    loadData();

    window.addEventListener("focus", loadData);

    return () => {
      window.removeEventListener("focus", loadData);
    };
  }, [loadData]);

  // SUMMARY CALCULATIONS
  const totalBudget = projects.reduce(
    (total, project) => total + Number(project.budget || 0),
    0
  );

  const totalExpenses = expenses.reduce(
    (total, expense) => total + Number(expense.amount || 0),
    0
  );

  const remainingBudget = totalBudget - totalExpenses;
  const recordedExpenses = expenses.length;

  // SEARCH AND FILTER
  const filteredExpenses = useMemo(() => {
    return expenses.filter((expense) => {
      const search = searchTerm.toLowerCase();

      const matchesSearch =
        (expense.description || "").toLowerCase().includes(search) ||
        (expense.projectName || "").toLowerCase().includes(search) ||
        (expense.client || "").toLowerCase().includes(search) ||
        (expense.vendor || "").toLowerCase().includes(search) ||
        (expense.category || "").toLowerCase().includes(search);

      const matchesCategory =
        categoryFilter === "All" ||
        expense.category === categoryFilter;

      return matchesSearch && matchesCategory;
    });
  }, [expenses, searchTerm, categoryFilter]);

  // OPEN ADD MODAL
  const openAddModal = () => {
    if (!projects.length) {
      alert("Please add a project before recording an expense.");
      return;
    }

    setEditingExpense(null);

    setFormData({
      ...initialForm,
      projectId: projects[0].id,
      date: new Date().toLocaleDateString("en-CA"),
    });

    setShowModal(true);
  };

  // OPEN EDIT MODAL
  const openEditModal = (expense) => {
    setEditingExpense(expense);

    setFormData({
      projectId: expense.projectId || "",
      category: expense.category || "Furniture",
      description: expense.description || "",
      amount: expense.amount ?? "",
      date: expense.date
        ? new Date(expense.date).toLocaleDateString("en-CA")
        : new Date().toLocaleDateString("en-CA"),
      vendor: expense.vendor || "",
      notes: expense.notes || "",
    });

    setShowModal(true);
  };

  // CLOSE MODAL
  const closeModal = () => {
    if (isSaving) return;

    setShowModal(false);
    setEditingExpense(null);
    setFormData(initialForm);
  };

  // HANDLE INPUTS
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // ADD OR UPDATE EXPENSE
  const handleSubmit = async (e) => {
    e.preventDefault();

    const amount = Number(formData.amount);

    if (
      !formData.projectId ||
      !formData.category ||
      !formData.description.trim() ||
      formData.amount === "" ||
      !Number.isFinite(amount) ||
      amount <= 0 ||
      !formData.date
    ) {
      alert("Please enter valid expense details.");
      return;
    }

    const expenseData = {
      projectId: formData.projectId,
      category: formData.category,
      description: formData.description.trim(),
      amount,
      date: formData.date,
      vendor: formData.vendor.trim(),
      notes: formData.notes.trim(),
    };

    try {
      setIsSaving(true);

      const url = editingExpense
        ? `${EXPENSES_API}/${editingExpense.id}`
        : EXPENSES_API;

      const response = await fetch(url, {
        method: editingExpense ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(expenseData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Could not save expense.");
      }

      await loadData();

      setShowModal(false);
      setEditingExpense(null);
      setFormData(initialForm);
    } catch (error) {
      console.error("Error saving expense:", error);
      alert(error.message || "Could not save expense.");
    } finally {
      setIsSaving(false);
    }
  };

  // DELETE EXPENSE
  const deleteExpense = async (id) => {
    if (!window.confirm("Are you sure you want to delete this expense?")) {
      return;
    }

    try {
      const response = await fetch(`${EXPENSES_API}/${id}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Could not delete expense.");
      }

      await loadData();
    } catch (error) {
      console.error("Error deleting expense:", error);
      alert(error.message || "Could not delete expense.");
    }
  };

  // FORMAT DATE
  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-PK", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <main className="main-content projects-page materials-page budget-page">

      {/* SUMMARY CARDS */}
      <section className="project-stats">

        <div className="project-stat-card">
          <div className="project-stat-icon green">
            <Wallet size={21} />
          </div>
          <p>Total Project Budget</p>
          <h3>{formatCurrency(totalBudget)}</h3>
          <span>Combined budgets of all projects</span>
        </div>

        <div className="project-stat-card">
          <div className="project-stat-icon blue">
            <TrendingDown size={21} />
          </div>
          <p>Total Expenses</p>
          <h3>{formatCurrency(totalExpenses)}</h3>
          <span>All recorded project expenses</span>
        </div>

        <div className="project-stat-card">
          <div className="project-stat-icon gold">
            <PiggyBank size={21} />
          </div>
          <p>Remaining Budget</p>
          <h3
            style={{
              color: remainingBudget < 0 ? "#c0392b" : undefined,
            }}
          >
            {formatCurrency(remainingBudget)}
          </h3>
          <span>
            {remainingBudget < 0
              ? "Expenses exceed total project budgets"
              : "Budget remaining after expenses"}
          </span>
        </div>

        <div className="project-stat-card">
          <div className="project-stat-icon">
            <ReceiptText size={21} />
          </div>
          <p>Recorded Expenses</p>
          <h3>{recordedExpenses}</h3>
          <span>Total saved expense records</span>
        </div>

      </section>

      {/* EXPENSES TABLE */}
      <section className="projects-table-section">

        <div className="projects-table-heading">
          <div>
            <h3>All Expenses</h3>
            <p>
              Track and manage expenses across your interior design projects.
            </p>
          </div>

          <div className="projects-heading-actions">
            <span className="project-count">
              {filteredExpenses.length} Expenses
            </span>

            <button
              type="button"
              className="new-project-btn"
              onClick={openAddModal}
            >
              <Plus size={17} />
              Add Expense
            </button>
          </div>
        </div>

        {/* SEARCH AND FILTER */}
        <div className="project-toolbar">

          <div className="project-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search expenses, projects or vendors..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <select
            className="project-filter"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="All">All Categories</option>

            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>

        </div>

        {/* EXPENSE TABLE */}
        <div className="projects-table-wrapper">

          <table className="projects-table">
            <thead>
              <tr>
                <th>EXPENSE</th>
                <th>PROJECT</th>
                <th>CATEGORY</th>
                <th>DATE</th>
                <th>VENDOR</th>
                <th>AMOUNT</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>

              {!isLoaded ? (
                <tr>
                  <td colSpan="7">
                    <div className="no-projects">
                      <Wallet size={35} />
                      <h3>Loading Budget Data...</h3>
                      <p>Please wait while data is retrieved.</p>
                    </div>
                  </td>
                </tr>
              ) : filteredExpenses.length > 0 ? (

                filteredExpenses.map((expense) => (
                  <tr key={expense.id}>

                    <td>
                      <div className="project-name-cell">
                        <div className="project-table-icon">
                          <ReceiptText size={18} />
                        </div>

                        <strong>{expense.description}</strong>
                      </div>
                    </td>

                    <td>
                      <div>
                        <strong>{expense.projectName || "—"}</strong>

                        <p
                          style={{
                            fontSize: "12px",
                            color: "#858b82",
                            margin: "4px 0 0",
                          }}
                        >
                          {expense.client || "—"}
                        </p>
                      </div>
                    </td>

                    <td>{expense.category}</td>

                    <td>{formatDate(expense.date)}</td>

                    <td>{expense.vendor || "—"}</td>

                    <td className="budget-cell">
                      {formatCurrency(expense.amount)}
                    </td>

                    <td>
                      <div className="project-actions">

                        <button
                          type="button"
                          title="Edit Expense"
                          onClick={() => openEditModal(expense)}
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          title="Delete Expense"
                          onClick={() => deleteExpense(expense.id)}
                        >
                          <Trash2 size={16} />
                        </button>

                      </div>
                    </td>

                  </tr>
                ))

              ) : (

                <tr>
                  <td colSpan="7">
                    <div className="no-projects">
                      <ReceiptText size={35} />
                      <h3>No Expenses Found</h3>

                      <p>
                        {expenses.length === 0
                          ? "No expenses have been recorded yet. Add your first expense."
                          : "Try changing your search or category filter."}
                      </p>
                    </div>
                  </td>
                </tr>

              )}

            </tbody>
          </table>

        </div>
      </section>

      {/* ADD / EDIT EXPENSE MODAL */}
      {showModal && (

        <div
          className="project-modal-overlay"
          onClick={closeModal}
        >

          <div
            className="project-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="project-modal-heading">

              <div>
                <h3>
                  {editingExpense ? "Edit Expense" : "Record New Expense"}
                </h3>

                <p>
                  Enter the expense details for your project.
                </p>
              </div>

              <button
                type="button"
                className="modal-close"
                onClick={closeModal}
                disabled={isSaving}
              >
                <X size={19} />
              </button>

            </div>

            <form onSubmit={handleSubmit}>

              <div className="form-group">
                <label>Select Project *</label>

                <select
                  name="projectId"
                  value={formData.projectId}
                  onChange={handleChange}
                  required
                >
                  <option value="">Choose a project</option>

                  {projects.map((project) => (
                    <option key={project.id} value={project.id}>
                      {project.name} — {project.client}
                    </option>
                  ))}

                </select>
              </div>

              <div className="form-group">
                <label>Expense Description *</label>

                <input
                  type="text"
                  name="description"
                  placeholder="e.g. Living room sofa purchase"
                  value={formData.description}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-row">

                <div className="form-group">
                  <label>Category *</label>

                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    required
                  >
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label>Amount (PKR) *</label>

                  <input
                    type="number"
                    name="amount"
                    min="0.01"
                    step="0.01"
                    placeholder="e.g. 25000"
                    value={formData.amount}
                    onChange={handleChange}
                    required
                  />
                </div>

              </div>

              <div className="form-row">

                <div className="form-group">
                  <label>Expense Date *</label>

                  <input
                    type="date"
                    name="date"
                    value={formData.date}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Vendor / Supplier</label>

                  <input
                    type="text"
                    name="vendor"
                    placeholder="Supplier name"
                    value={formData.vendor}
                    onChange={handleChange}
                  />
                </div>

              </div>

              <div className="form-group">
                <label>Additional Notes</label>

                <textarea
                  name="notes"
                  placeholder="Add additional expense details..."
                  value={formData.notes}
                  onChange={handleChange}
                  rows="3"
                />
              </div>

              <div className="project-form-actions">

                <button
                  type="button"
                  className="cancel-project-btn"
                  onClick={closeModal}
                  disabled={isSaving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="save-project-btn"
                  disabled={isSaving || projects.length === 0}
                >
                  {isSaving
                    ? "Saving..."
                    : editingExpense
                    ? "Update Expense"
                    : "Save Expense"}
                </button>

              </div>

            </form>

          </div>
        </div>

      )}

    </main>
  );
}
