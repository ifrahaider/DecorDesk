
"use client";

import { useState, useEffect } from "react";
import {
  Plus,
  Search,
  FolderKanban,
  Clock3,
  CheckCircle2,
  Eye,
  Pencil,
} from "lucide-react";

const API_URL = "http://localhost:5000/api/projects";
const CLIENTS_API_URL = "http://localhost:5000/api/clients";

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [clients, setClients] = useState([]);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editingProjectId, setEditingProjectId] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    client: "",
    type: "Residential",
    budget: "",
    status: "In Progress",
  });

  // Load projects and clients directly from MongoDB
  useEffect(() => {
    let isActive = true;

    async function loadData(showError = true) {
      try {
        const [projectsResponse, clientsResponse] =
          await Promise.all([
            fetch(API_URL),
            fetch(CLIENTS_API_URL),
          ]);

        if (!projectsResponse.ok || !clientsResponse.ok) {
          throw new Error("Could not load data from the backend.");
        }

        const databaseProjects = await projectsResponse.json();
        const databaseClients = await clientsResponse.json();

        if (!Array.isArray(databaseProjects) ||
            !Array.isArray(databaseClients)) {
          throw new Error("Invalid data received from the backend.");
        }

        // Show each registered client email only once
        const uniqueClients = Array.from(
          new Map(
            databaseClients.map((client) => [
              (client.email || client.id).trim().toLowerCase(),
              client,
            ])
          ).values()
        );

        if (isActive) {
          setProjects(databaseProjects);
          setClients(uniqueClients);
        }
      } catch (error) {
        console.error("Projects loading error:", error);

        if (isActive && showError) {
          alert(
            "Could not connect to the backend. Please check that your backend server is running."
          );
        }
      }
    }

    loadData();

    // Refresh data when returning to this page
    async function handleFocus() {
      await loadData(false);
    }

    window.addEventListener("focus", handleFocus);

    return () => {
      isActive = false;
      window.removeEventListener("focus", handleFocus);
    };
  }, []);

  // Search and status filtering
  const filteredProjects = projects.filter((project) => {
    const projectName = (project.name || "").toLowerCase();
    const clientName = (project.client || "").toLowerCase();
    const searchText = search.toLowerCase();

    const matchesSearch =
      projectName.includes(searchText) ||
      clientName.includes(searchText);

    const matchesStatus =
      statusFilter === "All" || project.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Summary calculations
  const totalProjects = projects.length;

  const inProgress = projects.filter(
    (project) => project.status === "In Progress"
  ).length;

  const underReview = projects.filter(
    (project) => project.status === "Under Review"
  ).length;

  const completed = projects.filter(
    (project) => project.status === "Completed"
  ).length;

  function formatBudget(amount) {
    return "Rs. " + Number(amount || 0).toLocaleString("en-PK");
  }

  // Open new project form
  function openNewProjectForm() {
    setEditingProjectId(null);

    setFormData({
      name: "",
      client: "",
      type: "Residential",
      budget: "",
      status: "In Progress",
    });

    setShowForm(true);
  }

  // Add or update project through MongoDB API
  async function handleAddProject(e) {
    e.preventDefault();

    if (!formData.name.trim()) {
      alert("Please enter a project name.");
      return;
    }

    if (!formData.client.trim()) {
      alert("Please select a registered client.");
      return;
    }

    if (Number(formData.budget) <= 0) {
      alert("Please enter a valid project budget.");
      return;
    }

    const projectData = {
      name: formData.name.trim(),
      client: formData.client.trim(),
      type: formData.type,
      budget: Number(formData.budget),
      status: formData.status,
    };

    setIsSaving(true);

    try {
      const isEditing = editingProjectId !== null;

      const response = await fetch(
        isEditing ? `${API_URL}/${editingProjectId}` : API_URL,
        {
          method: isEditing ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(projectData),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Could not save project.");
      }

      if (isEditing) {
        setProjects((prev) =>
          prev.map((project) =>
            project.id === editingProjectId ? result : project
          )
        );
      } else {
        setProjects((prev) => [result, ...prev]);
      }

      closeProjectForm();
    } catch (error) {
      console.error("Error saving project:", error);
      alert(error.message || "Something went wrong while saving.");
    } finally {
      setIsSaving(false);
    }
  }

  // Edit existing project
  function handleEditProject(project) {
    setEditingProjectId(project.id);

    setFormData({
      name: project.name || "",
      client: project.client || "",
      type: project.type || "Residential",
      budget: String(project.budget || ""),
      status: project.status || "In Progress",
    });

    setShowForm(true);
  }

  // Close form
  function closeProjectForm() {
    setShowForm(false);
    setEditingProjectId(null);

    setFormData({
      name: "",
      client: "",
      type: "Residential",
      budget: "",
      status: "In Progress",
    });
  }

  return (
    <main className="main-content projects-page">

      {/* Summary Cards */}
      <section className="project-stats">

        <div className="project-stat-card">
          <div className="project-stat-icon">
            <FolderKanban size={20} />
          </div>
          <p>Total Projects</p>
          <h3>{totalProjects.toString().padStart(2, "0")}</h3>
          <span>All registered projects</span>
        </div>

        <div className="project-stat-card">
          <div className="project-stat-icon green">
            <Clock3 size={20} />
          </div>
          <p>In Progress</p>
          <h3>{inProgress.toString().padStart(2, "0")}</h3>
          <span>Currently active</span>
        </div>

        <div className="project-stat-card">
          <div className="project-stat-icon gold">
            <Eye size={20} />
          </div>
          <p>Under Review</p>
          <h3>{underReview.toString().padStart(2, "0")}</h3>
          <span>Awaiting approval</span>
        </div>

        <div className="project-stat-card">
          <div className="project-stat-icon blue">
            <CheckCircle2 size={20} />
          </div>
          <p>Completed</p>
          <h3>{completed.toString().padStart(2, "0")}</h3>
          <span>Finished projects</span>
        </div>

      </section>

      {/* All Projects */}
      <section className="projects-table-section">

        <div className="projects-table-heading">
          <div>
            <h3>All Projects</h3>
            <p>View and manage your studio projects.</p>
          </div>

          <div className="projects-heading-actions">
            <span className="project-count">
              {filteredProjects.length} Projects
            </span>

            <button
              className="new-project-btn"
              onClick={openNewProjectForm}
            >
              <Plus size={18} />
              New Project
            </button>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="project-toolbar">

          <div className="project-search">
            <Search size={17} />
            <input
              type="text"
              placeholder="Search by project or client..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="project-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Status</option>
            <option value="In Progress">In Progress</option>
            <option value="Under Review">Under Review</option>
            <option value="Completed">Completed</option>
          </select>

        </div>

        {/* Projects Table */}
        <div className="projects-table-wrapper">
          <table className="projects-table">

            <thead>
              <tr>
                <th>PROJECT NAME</th>
                <th>CLIENT</th>
                <th>CATEGORY</th>
                <th>BUDGET</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {filteredProjects.map((project) => (
                <tr key={project.id}>

                  <td>
                    <div className="project-name-cell">
                      <div className="project-table-icon">
                        <FolderKanban size={18} />
                      </div>
                      <strong>{project.name}</strong>
                    </div>
                  </td>

                  <td>{project.client || "Not assigned"}</td>

                  <td>{project.type}</td>

                  <td className="budget-cell">
                    {formatBudget(project.budget)}
                  </td>

                  <td>
                    <span
                      className={`project-status ${
                        project.status === "In Progress"
                          ? "status-progress"
                          : project.status === "Under Review"
                          ? "status-review"
                          : "status-completed"
                      }`}
                    >
                      {project.status}
                    </span>
                  </td>

                  <td>
                    <div className="project-actions">

                      <button
                        type="button"
                        title="View project"
                        aria-label={`View ${project.name}`}
                        onClick={() =>
                          alert(
                            `${project.name}\nClient: ${project.client || "Not assigned"}\nBudget: ${formatBudget(project.budget)}\nStatus: ${project.status}`
                          )
                        }
                      >
                        <Eye size={17} />
                      </button>

                      <button
                        type="button"
                        title="Edit project"
                        aria-label={`Edit ${project.name}`}
                        onClick={() => handleEditProject(project)}
                      >
                        <Pencil size={16} />
                      </button>

                    </div>
                  </td>

                </tr>
              ))}

              {filteredProjects.length === 0 && (
                <tr>
                  <td colSpan="6" className="no-projects">
                    {projects.length === 0
                      ? "No projects yet. Click New Project to add your first project."
                      : "No projects found. Try another search or filter."}
                  </td>
                </tr>
              )}
            </tbody>

          </table>
        </div>

      </section>

      {/* Add / Edit Project Modal */}
      {showForm && (
        <div className="project-modal-overlay">

          <div className="project-modal">

            <div className="project-modal-heading">
              <div>
                <h3>
                  {editingProjectId !== null
                    ? "Edit Project"
                    : "Add New Project"}
                </h3>

                <p>
                  Enter the details of your interior design project.
                </p>
              </div>

              <button
                type="button"
                className="modal-close"
                onClick={closeProjectForm}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleAddProject}>

              <label>Project Name</label>
              <input
                required
                type="text"
                placeholder="e.g. Modern Kitchen Design"
                value={formData.name}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    name: e.target.value,
                  })
                }
              />

              <label>Client Name *</label>
              <select
                required
                value={formData.client}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    client: e.target.value,
                  })
                }
              >
                <option value="">Select a registered client</option>

                {clients.map((client) => (
                  <option
                    key={client.id || client.email}
                    value={client.name}
                  >
                    {client.name}
                  </option>
                ))}

                {formData.client &&
                  !clients.some(
                    (client) =>
                      client.name?.trim().toLowerCase() ===
                      formData.client.trim().toLowerCase()
                  ) && (
                    <option value={formData.client}>
                      {formData.client} (existing project)
                    </option>
                  )}
              </select>

              {clients.length === 0 && (
                <p className="design-upload-message">
                  No registered clients found. Add a client in the
                  Clients section before creating a project.
                </p>
              )}

              <label>Project Category</label>
              <select
                value={formData.type}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    type: e.target.value,
                  })
                }
              >
                <option value="Residential">Residential</option>
                <option value="Commercial">Commercial</option>
              </select>

              <label>Budget (PKR)</label>
              <input
                required
                type="number"
                min="1"
                placeholder="Enter project budget"
                value={formData.budget}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    budget: e.target.value,
                  })
                }
              />

              <label>Project Status</label>
              <select
                value={formData.status}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    status: e.target.value,
                  })
                }
              >
                <option value="In Progress">In Progress</option>
                <option value="Under Review">Under Review</option>
                <option value="Completed">Completed</option>
              </select>

              <div className="project-form-actions">

                <button
                  type="button"
                  className="cancel-project-btn"
                  onClick={closeProjectForm}
                  disabled={isSaving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="save-project-btn"
                  disabled={clients.length === 0 || isSaving}
                >
                  {isSaving
                    ? "Saving..."
                    : editingProjectId !== null
                    ? "Update Project"
                    : "Save Project"}
                </button>

              </div>

            </form>

          </div>

        </div>
      )}

    </main>
  );
}
