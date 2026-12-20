"use client";

import { useState, useEffect } from "react";
import {
  Plus,
  Search,
  Users,
  UserCheck,
  FolderKanban,
  UserPlus,
  Pencil,
  Trash2,
} from "lucide-react";

const CLIENTS_STORAGE_KEY = "decorDeskClients";
const PROJECTS_STORAGE_KEY = "decorDeskProjects";

export default function Clients() {
  const [clients, setClients] = useState([]);
  const [projects, setProjects] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);

  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingClientId, setEditingClientId] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
  });

  // Load clients and projects from localStorage
  useEffect(() => {
    function loadData() {
      try {
        const savedClients = localStorage.getItem(CLIENTS_STORAGE_KEY);
        const savedProjects = localStorage.getItem(PROJECTS_STORAGE_KEY);

        const parsedClients = savedClients
          ? JSON.parse(savedClients)
          : [];

        const parsedProjects = savedProjects
          ? JSON.parse(savedProjects)
          : [];

        setClients(Array.isArray(parsedClients) ? parsedClients : []);
        setProjects(Array.isArray(parsedProjects) ? parsedProjects : []);
      } catch (error) {
        console.error("Error loading clients and projects:", error);
      }

      setIsLoaded(true);
    }

    loadData();

    window.addEventListener("focus", loadData);
    window.addEventListener("storage", loadData);

    return () => {
      window.removeEventListener("focus", loadData);
      window.removeEventListener("storage", loadData);
    };
  }, []);

  // Save clients whenever they change
  useEffect(() => {
    if (!isLoaded) return;

    try {
      localStorage.setItem(
        CLIENTS_STORAGE_KEY,
        JSON.stringify(clients)
      );
    } catch (error) {
      console.error("Error saving clients:", error);
    }
  }, [clients, isLoaded]);

  // Match project client names with registered client names
  function getClientProjectCount(client) {
    const clientName = (client.name || "").trim().toLowerCase();

    return projects.filter(
      (project) =>
        (project.client || "").trim().toLowerCase() === clientName
    ).length;
  }

  // Search clients
  const filteredClients = clients.filter((client) => {
    const name = (client.name || "").toLowerCase();
    const email = (client.email || "").toLowerCase();
    const searchText = search.toLowerCase();

    return (
      name.includes(searchText) ||
      email.includes(searchText)
    );
  });

  // Summary calculations
  const totalClients = clients.length;

  const activeClients = clients.filter(
    (client) => getClientProjectCount(client) > 0
  ).length;

  const totalProjects = clients.reduce(
    (total, client) => total + getClientProjectCount(client),
    0
  );

  const unassignedClients = clients.filter(
    (client) => getClientProjectCount(client) === 0
  ).length;

  // Open new client form
  function openNewClientForm() {
    setEditingClientId(null);

    setFormData({
      name: "",
      email: "",
      phone: "",
    });

    setShowForm(true);
  }

  // Add or update client
  function handleSaveClient(e) {
    e.preventDefault();

    // Validate Pakistani mobile number
    if (!/^03[0-9]{9}$/.test(formData.phone)) {
      alert(
        "Please enter a valid 11-digit Pakistani mobile number starting with 03."
      );
      return;
    }

    const newClient = {
      id: editingClientId ?? crypto.randomUUID(),
      name: formData.name.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
    };

    if (editingClientId !== null) {
      setClients((prev) =>
        prev.map((client) =>
          client.id === editingClientId ? newClient : client
        )
      );
    } else {
      setClients((prev) => [newClient, ...prev]);
    }

    closeClientForm();
  }

  // Edit client
  function handleEditClient(client) {
    setEditingClientId(client.id);

    setFormData({
      name: client.name || "",
      email: client.email || "",
      phone: (client.phone || "").replace(/\D/g, "").slice(0, 11),
    });

    setShowForm(true);
  }

  // Delete client
  function handleDeleteClient(id) {
    const client = clients.find((item) => item.id === id);

    if (!client) return;

    const linkedProjects = getClientProjectCount(client);

    const message =
      linkedProjects > 0
        ? `This client has ${linkedProjects} linked project(s). Deleting the client will not delete those projects, but they will no longer be counted under this client. Continue?`
        : "Are you sure you want to delete this client?";

    const confirmed = window.confirm(message);

    if (confirmed) {
      setClients((prev) =>
        prev.filter((item) => item.id !== id)
      );
    }
  }

  // Close form
  function closeClientForm() {
    setShowForm(false);
    setEditingClientId(null);

    setFormData({
      name: "",
      email: "",
      phone: "",
    });
  }

  return (
    <main className="main-content projects-page">

      {/* Summary Cards */}
      <section className="project-stats">

        <div className="project-stat-card">
          <div className="project-stat-icon">
            <Users size={20} />
          </div>
          <p>Total Clients</p>
          <h3>{totalClients.toString().padStart(2, "0")}</h3>
          <span>All registered clients</span>
        </div>

        <div className="project-stat-card">
          <div className="project-stat-icon green">
            <UserCheck size={20} />
          </div>
          <p>Active Clients</p>
          <h3>{activeClients.toString().padStart(2, "0")}</h3>
          <span>With linked projects</span>
        </div>

        <div className="project-stat-card">
          <div className="project-stat-icon blue">
            <FolderKanban size={20} />
          </div>
          <p>Linked Projects</p>
          <h3>{totalProjects.toString().padStart(2, "0")}</h3>
          <span>Across registered clients</span>
        </div>

        <div className="project-stat-card">
          <div className="project-stat-icon gold">
            <UserPlus size={20} />
          </div>
          <p>Unassigned Clients</p>
          <h3>{unassignedClients.toString().padStart(2, "0")}</h3>
          <span>Without linked projects</span>
        </div>

      </section>

      {/* All Clients */}
      <section className="projects-table-section">

        <div className="projects-table-heading">
          <div>
            <h3>All Clients</h3>
            <p>View and manage your studio clients.</p>
          </div>

          <div className="projects-heading-actions">
            <span className="project-count">
              {filteredClients.length} Clients
            </span>

            <button
              className="new-project-btn"
              onClick={openNewClientForm}
            >
              <Plus size={18} />
              Add Client
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="project-toolbar">
          <div className="project-search">
            <Search size={17} />
            <input
              type="text"
              placeholder="Search by client name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* Clients Table */}
        <div className="projects-table-wrapper">
          <table className="projects-table">

            <thead>
              <tr>
                <th>CLIENT NAME</th>
                <th>EMAIL</th>
                <th>PHONE</th>
                <th>PROJECTS</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {filteredClients.map((client) => {
                const projectCount = getClientProjectCount(client);

                return (
                  <tr key={client.id}>

                    <td>
                      <div className="project-name-cell">
                        <div className="project-table-icon">
                          <Users size={18} />
                        </div>
                        <strong>{client.name}</strong>
                      </div>
                    </td>

                    <td>{client.email}</td>

                    <td>{client.phone}</td>

                    <td>{projectCount}</td>

                    <td>
                      <span
                        className={`project-status ${
                          projectCount > 0
                            ? "status-progress"
                            : "status-completed"
                        }`}
                      >
                        {projectCount > 0
                          ? "Active Client"
                          : "No Projects"}
                      </span>
                    </td>

                    <td>
                      <div className="project-actions">

                        <button
                          type="button"
                          title="Edit client"
                          aria-label={`Edit ${client.name}`}
                          onClick={() => handleEditClient(client)}
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          title="Delete client"
                          aria-label={`Delete ${client.name}`}
                          onClick={() => handleDeleteClient(client.id)}
                        >
                          <Trash2 size={16} />
                        </button>

                      </div>
                    </td>

                  </tr>
                );
              })}

              {filteredClients.length === 0 && (
                <tr>
                  <td colSpan="6" className="no-projects">
                    {clients.length === 0
                      ? "No clients yet. Click Add Client to register your first client."
                      : "No clients found. Try another search."}
                  </td>
                </tr>
              )}
            </tbody>

          </table>
        </div>

      </section>

      {/* Add / Edit Client Modal */}
      {showForm && (
        <div className="project-modal-overlay">

          <div className="project-modal">

            <div className="project-modal-heading">
              <div>
                <h3>
                  {editingClientId !== null
                    ? "Edit Client"
                    : "Add New Client"}
                </h3>

                <p>Enter your client's contact details.</p>
              </div>

              <button
                type="button"
                className="modal-close"
                onClick={closeClientForm}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSaveClient}>

              <label>Client Name</label>
              <input
                required
                type="text"
                placeholder="Enter client name"
                value={formData.name}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    name: e.target.value,
                  })
                }
              />

              <label>Email Address</label>
              <input
                required
                type="email"
                placeholder="Enter email address"
                value={formData.email}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    email: e.target.value,
                  })
                }
              />

              <label>Phone Number</label>
              <input
                required
                type="tel"
                inputMode="numeric"
                placeholder="03001234567"
                maxLength={11}
                pattern="03[0-9]{9}"
                title="Enter a valid 11-digit Pakistani mobile number starting with 03."
                value={formData.phone}
                onChange={(e) => {
                  const value = e.target.value
                    .replace(/\D/g, "")
                    .slice(0, 11);

                  setFormData({
                    ...formData,
                    phone: value,
                  });
                }}
              />

              <div className="project-form-actions">

                <button
                  type="button"
                  className="cancel-project-btn"
                  onClick={closeClientForm}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="save-project-btn"
                >
                  {editingClientId !== null
                    ? "Update Client"
                    : "Save Client"}
                </button>

              </div>

            </form>

          </div>

        </div>
      )}

    </main>
  );
}
