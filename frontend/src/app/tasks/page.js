
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ClipboardList,
  Clock3,
  CircleCheck,
  AlertTriangle,
  Search,
  Plus,
  Pencil,
  Trash2,
  X,
} from "lucide-react";

const TASKS_API = "http://localhost:5000/api/tasks";
const TASKS_SEED_KEY = "decorDeskTasksSeeded";

const initialForm = {
  title: "",
  project: "",
  assignedTo: "",
  dueDate: "",
  priority: "Medium",
  status: "Pending",
};

const initialTasks = [
  {
    title: "Finalize living room",
    project: "Minimalist Living Room",
    assignedTo: "Studio Admin",
    dueDate: "2026-12-23",
    priority: "High",
    status: "In Progress",
  },
  {
    title: "Review kitchen material",
    project: "Kitchen Renovation",
    assignedTo: "Studio Admin",
    dueDate: "2026-12-24",
    priority: "Medium",
    status: "Pending",
  },
  {
    title: "Complete bedroom",
    project: "Luxury Bedroom",
    assignedTo: "Studio Admin",
    dueDate: "2026-12-22",
    priority: "High",
    status: "Completed",
  },
  {
    title: "Office furniture",
    project: "Corporate Office Design",
    assignedTo: "Studio Admin",
    dueDate: "2026-12-26",
    priority: "Low",
    status: "Pending",
  },
];

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [formData, setFormData] = useState(initialForm);

  const [isLoading, setIsLoading] = useState(true);
  const hasFetched = useRef(false);

  // LOAD TASKS FROM MONGODB
  useEffect(() => {
    if (hasFetched.current) return;

    hasFetched.current = true;

    const loadTasks = async () => {
      try {
        const response = await fetch(TASKS_API);

        if (!response.ok) {
          throw new Error("Failed to load tasks.");
        }

        let data = await response.json();

        // INSERT SAMPLE TASKS ONLY ONCE
        if (
          data.length === 0 &&
          localStorage.getItem(TASKS_SEED_KEY) !== "true"
        ) {
          const savedTasks = [];

          for (const task of initialTasks) {
            const saveResponse = await fetch(TASKS_API, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify(task),
            });

            const savedTask = await saveResponse.json();

            if (!saveResponse.ok) {
              throw new Error(
                savedTask.message || "Failed to insert sample tasks."
              );
            }

            savedTasks.push(savedTask);
          }

          localStorage.setItem(TASKS_SEED_KEY, "true");
          data = savedTasks;
        } else if (data.length > 0) {
          localStorage.setItem(TASKS_SEED_KEY, "true");
        }

        setTasks(data);
      } catch (error) {
        console.error("Tasks loading error:", error);
        alert(error.message || "Unable to load tasks.");
      } finally {
        setIsLoading(false);
      }
    };

    loadTasks();
  }, []);

  // SUMMARY COUNTS
  const totalTasks = tasks.length;

  const inProgressTasks = tasks.filter(
    (task) => task.status === "In Progress"
  ).length;

  const completedTasks = tasks.filter(
    (task) => task.status === "Completed"
  ).length;

  const pendingTasks = tasks.filter(
    (task) => task.status === "Pending"
  ).length;

  // SEARCH AND FILTER
  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const search = searchTerm.toLowerCase();

      const matchesSearch =
        task.title.toLowerCase().includes(search) ||
        task.project.toLowerCase().includes(search) ||
        task.assignedTo.toLowerCase().includes(search);

      const matchesStatus =
        statusFilter === "All" || task.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [tasks, searchTerm, statusFilter]);

  // OPEN ADD MODAL
  const openAddModal = () => {
    setEditingTask(null);
    setFormData(initialForm);
    setShowModal(true);
  };

  // OPEN EDIT MODAL
  const openEditModal = (task) => {
    setEditingTask(task);

    setFormData({
      title: task.title,
      project: task.project,
      assignedTo: task.assignedTo,
      dueDate: task.dueDate,
      priority: task.priority,
      status: task.status,
    });

    setShowModal(true);
  };

  // CLOSE MODAL
  const closeModal = () => {
    setShowModal(false);
    setEditingTask(null);
    setFormData(initialForm);
  };

  // HANDLE INPUT CHANGES
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // ADD OR UPDATE TASK
  const handleSubmit = async (e) => {
    e.preventDefault();

    const taskData = {
      ...formData,
      title: formData.title.trim(),
      project: formData.project.trim(),
      assignedTo: formData.assignedTo.trim(),
    };

    if (
      !taskData.title ||
      !taskData.project ||
      !taskData.assignedTo ||
      !taskData.dueDate
    ) {
      alert("Please complete all required fields.");
      return;
    }

    try {
      const url = editingTask
        ? `${TASKS_API}/${editingTask.id}`
        : TASKS_API;

      const response = await fetch(url, {
        method: editingTask ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(taskData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to save task.");
      }

      if (editingTask) {
        setTasks((previous) =>
          previous.map((task) =>
            task.id === editingTask.id ? result : task
          )
        );
      } else {
        setTasks((previous) => [result, ...previous]);
      }

      closeModal();
    } catch (error) {
      console.error("Task save error:", error);
      alert(error.message || "Unable to save task.");
    }
  };

  // DELETE TASK
  const deleteTask = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this task?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`${TASKS_API}/${id}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to delete task.");
      }

      setTasks((previous) =>
        previous.filter((task) => task.id !== id)
      );
    } catch (error) {
      console.error("Task delete error:", error);
      alert(error.message || "Unable to delete task.");
    }
  };

  return (
    <main className="main-content projects-page tasks-page">

      {/* SUMMARY CARDS */}
      <section className="project-stats">

        <div className="project-stat-card">
          <div className="project-stat-icon green">
            <ClipboardList size={21} />
          </div>
          <p>Total Tasks</p>
          <h3>{totalTasks.toString().padStart(2, "0")}</h3>
          <span>All assigned tasks</span>
        </div>

        <div className="project-stat-card">
          <div className="project-stat-icon gold">
            <Clock3 size={21} />
          </div>
          <p>In Progress</p>
          <h3>{inProgressTasks.toString().padStart(2, "0")}</h3>
          <span>Tasks currently in progress</span>
        </div>

        <div className="project-stat-card">
          <div className="project-stat-icon blue">
            <CircleCheck size={21} />
          </div>
          <p>Completed</p>
          <h3>{completedTasks.toString().padStart(2, "0")}</h3>
          <span>Successfully completed tasks</span>
        </div>

        <div className="project-stat-card">
          <div className="project-stat-icon">
            <AlertTriangle size={21} />
          </div>
          <p>Pending</p>
          <h3>{pendingTasks.toString().padStart(2, "0")}</h3>
          <span>Tasks waiting to be started</span>
        </div>

      </section>

      {/* TASKS TABLE SECTION */}
      <section className="projects-table-section">

        <div className="projects-table-heading">
          <div>
            <h3>All Tasks</h3>
            <p>
              Assign tasks and monitor your interior design project progress.
            </p>
          </div>

          <div className="projects-heading-actions">
            <span className="project-count">
              {filteredTasks.length} Tasks
            </span>

            <button
              className="new-project-btn"
              onClick={openAddModal}
            >
              <Plus size={17} />
              Add Task
            </button>
          </div>
        </div>

        {/* SEARCH AND FILTER */}
        <div className="project-toolbar">

          <div className="project-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search tasks or projects..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <select
            className="project-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>

        </div>

        {/* TASKS TABLE */}
        <div className="projects-table-wrapper tasks-table-wrapper">
          <table className="projects-table tasks-table">

            <thead>
              <tr>
                <th>TASK</th>
                <th>PROJECT</th>
                <th>ASSIGNED TO</th>
                <th>DUE DATE</th>
                <th>PRIORITY</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan="7">
                    <div className="no-projects">
                      <p>Loading tasks...</p>
                    </div>
                  </td>
                </tr>
              ) : filteredTasks.length > 0 ? (
                filteredTasks.map((task) => (
                  <tr key={task.id}>

                    <td>
                      <div className="project-name-cell">
                        <div className="project-table-icon">
                          <ClipboardList size={18} />
                        </div>
                        <strong>{task.title}</strong>
                      </div>
                    </td>

                    <td>{task.project}</td>

                    <td>{task.assignedTo}</td>

                    <td>
                      {new Date(
                        task.dueDate + "T00:00:00"
                      ).toLocaleDateString("en-PK", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>

                    <td>
                      <span
                        className={`project-status ${
                          task.priority === "High"
                            ? "status-progress"
                            : task.priority === "Medium"
                            ? "status-review"
                            : "status-completed"
                        }`}
                      >
                        {task.priority}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`project-status ${
                          task.status === "In Progress"
                            ? "status-progress"
                            : task.status === "Completed"
                            ? "status-completed"
                            : "status-review"
                        }`}
                      >
                        {task.status}
                      </span>
                    </td>

                    <td>
                      <div className="project-actions">
                        <button
                          type="button"
                          title="Edit Task"
                          onClick={() => openEditModal(task)}
                        >
                          <Pencil size={14} />
                        </button>

                        <button
                          type="button"
                          title="Delete Task"
                          onClick={() => deleteTask(task.id)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>

                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7">
                    <div className="no-projects">
                      <ClipboardList size={35} />
                      <h3>No Tasks Found</h3>
                      <p>
                        {tasks.length === 0
                          ? "Add your first task to get started."
                          : "Try changing your search or status filter."}
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>

          </table>
        </div>

      </section>

      {/* ADD / EDIT TASK MODAL */}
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
                  {editingTask ? "Edit Task" : "Add New Task"}
                </h3>
                <p>Enter the task details below.</p>
              </div>

              <button
                type="button"
                className="modal-close"
                onClick={closeModal}
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>

              <div className="form-group">
                <label>Task Title *</label>
                <input
                  type="text"
                  name="title"
                  placeholder="e.g. Finalize room design"
                  value={formData.title}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Project Name *</label>
                <input
                  type="text"
                  name="project"
                  placeholder="e.g. Modern Living Room"
                  value={formData.project}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-group">
                <label>Assigned To *</label>
                <input
                  type="text"
                  name="assignedTo"
                  placeholder="Enter team member name"
                  value={formData.assignedTo}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="form-row">

                <div className="form-group">
                  <label>Due Date *</label>
                  <input
                    type="date"
                    name="dueDate"
                    value={formData.dueDate}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Priority</label>
                  <select
                    name="priority"
                    value={formData.priority}
                    onChange={handleChange}
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                  </select>
                </div>

              </div>

              <div className="form-group">
                <label>Status</label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                >
                  <option value="Pending">Pending</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>

              <div className="project-form-actions">
                <button
                  type="button"
                  className="cancel-project-btn"
                  onClick={closeModal}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="save-project-btn"
                >
                  {editingTask ? "Update Task" : "Save Task"}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </main>
  );
}
