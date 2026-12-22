
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ClipboardCheck,
  Clock3,
  CircleCheck,
  AlertTriangle,
  Search,
  Plus,
  Trash2,
  X,
  MessageSquare,
  Eye,
} from "lucide-react";

const APPROVALS_API = "http://localhost:5000/api/approvals";
const PROJECTS_API = "http://localhost:5000/api/projects";
const CLIENTS_API = "http://localhost:5000/api/clients";
const CONCEPTS_API = "http://localhost:5000/api/design-concepts";

const initialForm = {
  projectId: "",
  conceptId: "",
};

const getId = (item) => String(item?._id ?? item?.id ?? "");

export default function Approvals() {
  const [approvals, setApprovals] = useState([]);
  const [projects, setProjects] = useState([]);
  const [clients, setClients] = useState([]);
  const [concepts, setConcepts] = useState([]);

  const [form, setForm] = useState(initialForm);
  const [selectedApproval, setSelectedApproval] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // FETCH DATA
  const fetchData = async () => {
    try {
      setIsLoading(true);
      setErrorMessage("");

      const responses = await Promise.all([
        fetch(APPROVALS_API),
        fetch(PROJECTS_API),
        fetch(CLIENTS_API),
        fetch(CONCEPTS_API),
      ]);

      if (responses.some((response) => !response.ok)) {
        throw new Error("Failed to load approval data.");
      }

      const [
        approvalsData,
        projectsData,
        clientsData,
        conceptsData,
      ] = await Promise.all(
        responses.map((response) => response.json())
      );

      setApprovals(approvalsData);
      setProjects(projectsData);
      setClients(clientsData);
      setConcepts(conceptsData);
    } catch (error) {
      setErrorMessage(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // STATISTICS
  const totalApprovals = approvals.length;

  const pendingApprovals = approvals.filter(
    (item) => item.status === "Pending"
  ).length;

  const approvedCount = approvals.filter(
    (item) => item.status === "Approved"
  ).length;

  const changesRequestedCount = approvals.filter(
    (item) => item.status === "Changes Requested"
  ).length;

  // LOOKUP HELPERS
  const getProject = (id) =>
    projects.find((item) => getId(item) === String(id));

  const getConcept = (id) =>
    concepts.find((item) => getId(item) === String(id));

  const getProjectName = (id) =>
    getProject(id)?.name || "Project not found";

  const getConceptName = (id) =>
    getConcept(id)?.title || "Design concept not found";

  const getStatusClass = (status) => {
    if (status === "Approved") return "status-completed";
    if (status === "Changes Requested") return "status-progress";
    return "status-review";
  };

  const formatDate = (date) => {
    if (!date) return "—";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "—";

    return parsedDate.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // SEARCH AND FILTER
  const filteredApprovals = useMemo(() => {
    return approvals.filter((approval) => {
      const project = getProject(approval.projectId);
      const concept = getConcept(approval.conceptId);
      const search = searchTerm.trim().toLowerCase();

      const matchesSearch =
        !search ||
        approval.clientName?.toLowerCase().includes(search) ||
        approval.clientEmail?.toLowerCase().includes(search) ||
        project?.name?.toLowerCase().includes(search) ||
        concept?.title?.toLowerCase().includes(search) ||
        approval.feedback?.toLowerCase().includes(search);

      const matchesStatus =
        statusFilter === "All" ||
        approval.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [approvals, projects, concepts, searchTerm, statusFilter]);

  // OPEN CREATE MODAL
  const openCreateModal = () => {
    setForm(initialForm);
    setErrorMessage("");
    setIsModalOpen(true);
  };

  // CLOSE CREATE MODAL
  const closeModal = () => {
    setIsModalOpen(false);
    setForm(initialForm);
  };

  // VIEW APPROVAL DETAILS
  const openViewModal = (approval) => {
    setSelectedApproval(approval);
    setIsViewOpen(true);
  };

  const closeViewModal = () => {
    setSelectedApproval(null);
    setIsViewOpen(false);
  };

  // FORM CHANGE
  const handleFormChange = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
      ...(field === "projectId" ? { conceptId: "" } : {}),
    }));
  };

  // SELECTED PROJECT
  const selectedProject = projects.find(
    (project) => getId(project) === form.projectId
  );

  // MATCH CLIENT WITH PROJECT
  const normalizeName = (value) =>
    (value || "").trim().toLowerCase().replace(/\s+/g, " ");

  const selectedClient = selectedProject
    ? clients.find(
        (client) =>
          normalizeName(client.name) ===
          normalizeName(selectedProject.client)
      )
    : null;

  // CONCEPTS FOR SELECTED PROJECT
  const projectConcepts = concepts.filter(
    (concept) =>
      String(concept.projectId) === form.projectId
  );

  // CHECK WHETHER A CONCEPT ALREADY HAS AN APPROVAL REQUEST
  const isConceptAlreadyRequested = (conceptId) => {
    return approvals.some(
      (approval) =>
        String(approval.conceptId) === String(conceptId)
    );
  };

  // CREATE APPROVAL REQUEST
  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setIsSaving(true);
      setErrorMessage("");

      if (!selectedProject) {
        throw new Error("Please select a project.");
      }

      if (!selectedClient) {
        throw new Error(
          `The client "${selectedProject.client}" assigned to this project is not registered in the Clients module. Please add the matching client first.`
        );
      }

      if (!form.conceptId) {
        throw new Error("Please select a design concept.");
      }

      // PREVENT DUPLICATE REQUESTS
      if (isConceptAlreadyRequested(form.conceptId)) {
        throw new Error(
          "This design concept has already been submitted for approval. Please select another concept."
        );
      }

      const response = await fetch(APPROVALS_API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          projectId: form.projectId,
          conceptId: form.conceptId,
          clientName: selectedClient.name,
          clientEmail: selectedClient.email,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to create approval request."
        );
      }

      closeModal();
      await fetchData();
    } catch (error) {
      setErrorMessage(error.message);
    } finally {
      setIsSaving(false);
    }
  };

  // DELETE APPROVAL
  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this approval request? The design concept will become available for approval again."
    );

    if (!confirmed) return;

    try {
      setErrorMessage("");

      const response = await fetch(`${APPROVALS_API}/${id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to delete approval."
        );
      }

      await fetchData();
    } catch (error) {
      setErrorMessage(error.message);
    }
  };

  return (
    <main className="main-content projects-page approvals-page">

      {/* STATISTICS */}
      <div className="project-stats">

        <div className="project-stat-card">
          <div className="project-stat-icon green">
            <ClipboardCheck size={20} />
          </div>
          <div>
            <span>Total Approvals</span>
            <h2>{String(totalApprovals).padStart(2, "0")}</h2>
          </div>
        </div>

        <div className="project-stat-card">
          <div className="project-stat-icon gold">
            <Clock3 size={20} />
          </div>
          <div>
            <span>Pending</span>
            <h2>{String(pendingApprovals).padStart(2, "0")}</h2>
          </div>
        </div>

        <div className="project-stat-card">
          <div className="project-stat-icon blue">
            <CircleCheck size={20} />
          </div>
          <div>
            <span>Approved</span>
            <h2>{String(approvedCount).padStart(2, "0")}</h2>
          </div>
        </div>

        <div className="project-stat-card">
          <div className="project-stat-icon">
            <AlertTriangle size={20} />
          </div>
          <div>
            <span>Changes Requested</span>
            <h2>{String(changesRequestedCount).padStart(2, "0")}</h2>
          </div>
        </div>

      </div>

      {/* APPROVALS TABLE */}
      <section className="projects-table-section">

        <div className="projects-table-heading">
          <div>
            <h2>All Approvals</h2>
            <p>View client approval requests and responses.</p>
          </div>

          <div className="projects-heading-actions">
            <span className="project-count">
              {totalApprovals} Approvals
            </span>

            <button
              className="new-project-btn"
              onClick={openCreateModal}
            >
              <Plus size={18} />
              New Approval
            </button>
          </div>
        </div>

        {/* SEARCH AND FILTER */}
        <div className="project-toolbar">

          <div className="project-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search approvals..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>

          <select
            className="project-filter"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Changes Requested">Changes Requested</option>
          </select>

        </div>

        {/* APPROVALS TABLE */}
        <div className="projects-table-wrapper">
          <table className="projects-table">

            <thead>
              <tr>
                <th>Design Concept</th>
                <th>Project</th>
                <th>Client</th>
                <th>Requested On</th>
                <th>Status</th>
                <th>Feedback</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan="7" className="no-projects">
                    Loading approvals...
                  </td>
                </tr>
              ) : filteredApprovals.length === 0 ? (
                <tr>
                  <td colSpan="7" className="no-projects">
                    No approval requests found.
                  </td>
                </tr>
              ) : (
                filteredApprovals.map((approval) => (
                  <tr key={getId(approval)}>

                    <td>
                      <div className="project-name-cell">
                        <div className="project-table-icon">
                          <ClipboardCheck size={18} />
                        </div>
                        <strong>
                          {getConceptName(approval.conceptId)}
                        </strong>
                      </div>
                    </td>

                    <td>{getProjectName(approval.projectId)}</td>

                    <td>
                      <div>
                        <strong>{approval.clientName}</strong>
                        <div className="approval-client-email">
                          {approval.clientEmail}
                        </div>
                      </div>
                    </td>

                    <td>{formatDate(approval.createdAt)}</td>

                    <td>
                      <span
                        className={`project-status ${getStatusClass(
                          approval.status
                        )}`}
                      >
                        {approval.status}
                      </span>
                    </td>

                    <td>
                      <div className="approval-feedback">
                        <MessageSquare size={14} />
                        <span title={approval.feedback || "No feedback"}>
                          {approval.feedback || "No feedback"}
                        </span>
                      </div>
                    </td>

                    <td>
                      <div className="project-actions">

                        <button
                          className="project-edit"
                          title="View approval details"
                          onClick={() => openViewModal(approval)}
                        >
                          <Eye size={15} />
                        </button>

                        <button
                          className="project-delete"
                          title="Delete approval"
                          onClick={() => handleDelete(getId(approval))}
                        >
                          <Trash2 size={14} />
                        </button>

                      </div>
                    </td>

                  </tr>
                ))
              )}
            </tbody>

          </table>
        </div>

      </section>

      {/* CREATE APPROVAL MODAL */}
      {isModalOpen && (
        <div className="project-modal-overlay">

          <div className="project-modal">

            <div className="project-modal-heading">
              <div>
                <h2>New Approval Request</h2>
                <p>
                  Select a project and an available design concept.
                </p>
              </div>

              <button
                type="button"
                className="modal-close"
                onClick={closeModal}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>

              <div className="project-form-grid">

                {/* PROJECT */}
                <div className="project-form-group">
                  <label>Project</label>

                  <select
                    value={form.projectId}
                    onChange={(event) =>
                      handleFormChange("projectId", event.target.value)
                    }
                    required
                  >
                    <option value="">Select Project</option>

                    {projects.map((project) => (
                      <option
                        key={getId(project)}
                        value={getId(project)}
                      >
                        {project.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* DESIGN CONCEPT */}
                <div className="project-form-group">
                  <label>Design Concept</label>

                  <select
                    value={form.conceptId}
                    onChange={(event) =>
                      handleFormChange("conceptId", event.target.value)
                    }
                    required
                    disabled={!form.projectId}
                  >
                    <option value="">Select Design Concept</option>

                    {projectConcepts.map((concept) => {
                      const alreadyRequested =
                        isConceptAlreadyRequested(getId(concept));

                      return (
                        <option
                          key={getId(concept)}
                          value={getId(concept)}
                          disabled={alreadyRequested}
                          className={
                            alreadyRequested
                              ? "concept-unavailable"
                              : ""
                          }
                        >
                          {concept.title}
                        </option>
                      );
                    })}
                  </select>

                  {/* NO CONCEPTS */}
                  {form.projectId && projectConcepts.length === 0 && (
                    <p className="approval-client-match">
                      No design concepts are available for this project.
                      Add a concept in Design Studio first.
                    </p>
                  )}
                </div>

                {/* AUTOMATIC CLIENT */}
                <div className="project-form-group">
                  <label>Client (Automatically Filled)</label>

                  <input
                    type="text"
                    value={selectedProject?.client || ""}
                    placeholder="Client name will appear after selecting a project"
                    readOnly
                  />

                  {selectedProject && (
                    <p className="approval-client-match">
                      {selectedClient
                        ? `Client email: ${selectedClient.email}`
                        : `No registered client matches "${selectedProject.client}".`}
                    </p>
                  )}
                </div>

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
                  disabled={
                    isSaving ||
                    !selectedProject ||
                    !selectedClient ||
                    !form.conceptId ||
                    isConceptAlreadyRequested(form.conceptId)
                  }
                >
                  {isSaving ? "Sending..." : "Create Request"}
                </button>

              </div>

            </form>

          </div>
        </div>
      )}

      {/* VIEW APPROVAL DETAILS */}
      {isViewOpen && selectedApproval && (
        <div className="project-modal-overlay">

          <div className="project-modal approval-view-modal">

            <div className="project-modal-heading">
              <div>
                <h2>Approval Details</h2>
                <p>View the client's approval response and feedback.</p>
              </div>

              <button
                type="button"
                className="modal-close"
                onClick={closeViewModal}
              >
                <X size={20} />
              </button>
            </div>

            <div className="approval-details-content">

              <div className="approval-detail-item">
                <span>Design Concept</span>
                <strong>
                  {getConceptName(selectedApproval.conceptId)}
                </strong>
              </div>

              <div className="approval-detail-item">
                <span>Project</span>
                <strong>
                  {getProjectName(selectedApproval.projectId)}
                </strong>
              </div>

              <div className="approval-detail-item">
                <span>Client Name</span>
                <strong>{selectedApproval.clientName || "—"}</strong>
              </div>

              <div className="approval-detail-item">
                <span>Client Email</span>
                <strong>{selectedApproval.clientEmail || "—"}</strong>
              </div>

              <div className="approval-detail-item">
                <span>Requested On</span>
                <strong>{formatDate(selectedApproval.createdAt)}</strong>
              </div>

              <div className="approval-detail-item">
                <span>Current Status</span>
                <strong>
                  <span
                    className={`project-status ${getStatusClass(
                      selectedApproval.status
                    )}`}
                  >
                    {selectedApproval.status}
                  </span>
                </strong>
              </div>

              <div className="approval-detail-feedback">
                <span>
                  <MessageSquare size={15} />
                  Client Feedback
                </span>

                <p>
                  {selectedApproval.feedback ||
                    "The client has not provided any feedback yet."}
                </p>
              </div>

            </div>

            <div className="project-form-actions">
              <button
                type="button"
                className="save-project-btn"
                onClick={closeViewModal}
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

      {errorMessage && (
        <div className="approval-error">
          {errorMessage}
        </div>
      )}

    </main>
  );
}
