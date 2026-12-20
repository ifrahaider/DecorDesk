
"use client";

import { useState, useEffect } from "react";
import {
  Palette,
  FolderKanban,
  Clock3,
  CheckCircle2,
  Search,
  ArrowLeft,
  Sofa,
  Plus,
  Pencil,
  Trash2,
  X,
  Save,
} from "lucide-react";

const PROJECTS_STORAGE_KEY = "decorDeskProjects";
const CONCEPTS_STORAGE_KEY = "decorDeskDesignConcepts";

const designStyles = [
  "Modern",
  "Luxury",
  "Minimalist",
  "Contemporary",
  "Traditional",
  "Industrial",
  "Scandinavian",
  "Bohemian",
  "Classic",
];

export default function DesignStudio() {
  const [projects, setProjects] = useState([]);
  const [concepts, setConcepts] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedProject, setSelectedProject] = useState(null);
  const [isLoaded, setIsLoaded] = useState(false);

  const [showConceptForm, setShowConceptForm] = useState(false);
  const [editingConceptId, setEditingConceptId] = useState(null);

  const [formData, setFormData] = useState({
    title: "",
    style: "Modern",
    description: "",
  });

  // Load projects and design concepts
  useEffect(() => {
    function loadData() {
      try {
        const savedProjects = localStorage.getItem(
          PROJECTS_STORAGE_KEY
        );

        const savedConcepts = localStorage.getItem(
          CONCEPTS_STORAGE_KEY
        );

        const parsedProjects = savedProjects
          ? JSON.parse(savedProjects)
          : [];

        const parsedConcepts = savedConcepts
          ? JSON.parse(savedConcepts)
          : [];

        setProjects(
          Array.isArray(parsedProjects) ? parsedProjects : []
        );

        setConcepts(
          Array.isArray(parsedConcepts) ? parsedConcepts : []
        );
      } catch (error) {
        console.error("Error loading Design Studio data:", error);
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

  // Save concepts to Local Storage
  useEffect(() => {
    if (!isLoaded) return;

    try {
      localStorage.setItem(
        CONCEPTS_STORAGE_KEY,
        JSON.stringify(concepts)
      );
    } catch (error) {
      console.error("Error saving design concepts:", error);
      alert(
        "Unable to save concepts. Your browser storage may be full."
      );
    }
  }, [concepts, isLoaded]);

  // Keep selected project updated
  useEffect(() => {
    if (!selectedProject) return;

    const updatedProject = projects.find(
      (project) =>
        String(project.id) === String(selectedProject.id)
    );

    if (updatedProject) {
      setSelectedProject(updatedProject);
    } else {
      setSelectedProject(null);
    }
  }, [projects]);

  // Filter projects
  const filteredProjects = projects.filter((project) => {
    const name = (project.name || "").toLowerCase();
    const client = (project.client || "").toLowerCase();
    const searchText = search.toLowerCase();

    return (
      name.includes(searchText) ||
      client.includes(searchText)
    );
  });

  // Project statistics
  const activeProjects = projects.filter(
    (project) =>
      (project.status || "").toLowerCase() === "in progress"
  ).length;

  const completedProjects = projects.filter(
    (project) =>
      (project.status || "").toLowerCase() === "completed"
  ).length;

  const underReviewProjects = projects.filter(
    (project) =>
      (project.status || "").toLowerCase() === "under review"
  ).length;

  // Get concepts belonging only to the selected project
  const projectConcepts = selectedProject
    ? concepts.filter(
        (concept) =>
          String(concept.projectId) ===
          String(selectedProject.id)
      )
    : [];

  // Reset concept form
  function resetConceptForm() {
    setFormData({
      title: "",
      style: "Modern",
      description: "",
    });

    setEditingConceptId(null);
    setShowConceptForm(false);
  }

  // Open new concept form
  function openConceptForm() {
    setEditingConceptId(null);

    setFormData({
      title: "",
      style: "Modern",
      description: "",
    });

    setShowConceptForm(true);
  }

  // Save or update concept
  function handleSaveConcept(e) {
    e.preventDefault();

    if (!selectedProject) return;

    const conceptData = {
      id: editingConceptId || crypto.randomUUID(),
      projectId: selectedProject.id,
      title: formData.title.trim(),
      style: formData.style,
      description: formData.description.trim(),
      updatedAt: new Date().toISOString(),
    };

    if (editingConceptId) {
      setConcepts((previousConcepts) =>
        previousConcepts.map((concept) =>
          concept.id === editingConceptId
            ? {
                ...concept,
                ...conceptData,
              }
            : concept
        )
      );
    } else {
      setConcepts((previousConcepts) => [
        conceptData,
        ...previousConcepts,
      ]);
    }

    resetConceptForm();
  }

  // Edit concept
  function handleEditConcept(concept) {
    setEditingConceptId(concept.id);

    setFormData({
      title: concept.title || "",
      style: concept.style || "Modern",
      description: concept.description || "",
    });

    setShowConceptForm(true);
  }

  // Delete concept
  function handleDeleteConcept(conceptId) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this design concept?"
    );

    if (!confirmed) return;

    setConcepts((previousConcepts) =>
      previousConcepts.filter(
        (concept) => concept.id !== conceptId
      )
    );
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
          <h3>{projects.length.toString().padStart(2, "0")}</h3>
          <span>Available workspaces</span>
        </div>

        <div className="project-stat-card">
          <div className="project-stat-icon green">
            <Clock3 size={20} />
          </div>
          <p>In Progress</p>
          <h3>{activeProjects.toString().padStart(2, "0")}</h3>
          <span>Active projects</span>
        </div>

        <div className="project-stat-card">
          <div className="project-stat-icon blue">
            <CheckCircle2 size={20} />
          </div>
          <p>Completed</p>
          <h3>{completedProjects.toString().padStart(2, "0")}</h3>
          <span>Finished projects</span>
        </div>

        <div className="project-stat-card">
          <div className="project-stat-icon gold">
            <Palette size={20} />
          </div>
          <p>Under Review</p>
          <h3>{underReviewProjects.toString().padStart(2, "0")}</h3>
          <span>Projects under review</span>
        </div>

      </section>

      {/* Individual Project Workspace */}
      {selectedProject ? (

        <section className="projects-table-section">

          <div className="projects-table-heading">

            <div>
              <h3>{selectedProject.name}</h3>
              <p>
                Design Workspace
                {selectedProject.client
                  ? ` · ${selectedProject.client}`
                  : ""}
              </p>
            </div>

            <button
              type="button"
              className="new-project-btn"
              onClick={() => {
                resetConceptForm();
                setSelectedProject(null);
              }}
            >
              <ArrowLeft size={17} />
              Back to Projects
            </button>

          </div>

          {/* Workspace Overview */}
          <div className="workspace-overview">
            <div>
              <span>PROJECT TYPE</span>
              <strong>
                {selectedProject.type || "Interior Design"}
              </strong>
            </div>

            <div>
              <span>PROJECT STATUS</span>
              <strong>
                {selectedProject.status || "Not specified"}
              </strong>
            </div>

            <div>
              <span>TOTAL CONCEPTS</span>
              <strong>{projectConcepts.length}</strong>
            </div>
          </div>

          {/* Concepts Heading */}
          <div className="concepts-heading">
            <div>
              <h3>Design Concepts</h3>
              <p>
                Create and manage different design ideas for this project.
              </p>
            </div>

            <button
              type="button"
              className="new-project-btn"
              onClick={openConceptForm}
            >
              <Plus size={17} />
              Add Concept
            </button>
          </div>

          {/* Add / Edit Concept Form */}
          {showConceptForm && (
            <div className="concept-form-card">

              <div className="concept-form-heading">
                <div>
                  <h3>
                    {editingConceptId
                      ? "Edit Design Concept"
                      : "Create Design Concept"}
                  </h3>
                  <p>
                    Add the basic details of your design idea.
                  </p>
                </div>

                <button
                  type="button"
                  className="concept-close-btn"
                  onClick={resetConceptForm}
                  aria-label="Close form"
                >
                  <X size={19} />
                </button>
              </div>

              <form onSubmit={handleSaveConcept}>

                <div className="concept-form-grid">

                  <div className="concept-form-field">
                    <label>Concept Title</label>
                    <input
                      type="text"
                      required
                      maxLength={70}
                      placeholder="e.g. Modern Living Room Concept"
                      value={formData.title}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          title: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div className="concept-form-field">
                    <label>Design Style</label>
                    <select
                      value={formData.style}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          style: e.target.value,
                        })
                      }
                    >
                      {designStyles.map((style) => (
                        <option key={style} value={style}>
                          {style}
                        </option>
                      ))}
                    </select>
                  </div>

                </div>

                <div className="concept-form-field">
                  <label>Description</label>
                  <textarea
                    required
                    rows={4}
                    maxLength={1000}
                    placeholder="Describe the design idea, furniture, materials, lighting and overall look..."
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        description: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="concept-form-actions">

                  <button
                    type="button"
                    className="cancel-project-btn"
                    onClick={resetConceptForm}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="save-project-btn"
                  >
                    <Save size={16} />
                    {editingConceptId
                      ? "Update Concept"
                      : "Save Concept"}
                  </button>

                </div>

              </form>

            </div>
          )}

          {/* Concept Cards */}
          <div className="concepts-grid">

            {projectConcepts.map((concept) => (

              <article className="concept-card" key={concept.id}>

                <div className="concept-card-top">
                  <div className="concept-card-icon">
                    <Palette size={23} />
                  </div>

                  <span className="concept-style-tag">
                    {concept.style}
                  </span>
                </div>

                <h3>{concept.title}</h3>

                <p>{concept.description}</p>

                <div className="concept-card-footer">

                  <span>Design Concept</span>

                  <div className="concept-card-actions">

                    <button
                      type="button"
                      title="Edit concept"
                      onClick={() => handleEditConcept(concept)}
                    >
                      <Pencil size={16} />
                    </button>

                    <button
                      type="button"
                      title="Delete concept"
                      onClick={() =>
                        handleDeleteConcept(concept.id)
                      }
                    >
                      <Trash2 size={16} />
                    </button>

                  </div>

                </div>

              </article>

            ))}

            {projectConcepts.length === 0 && (
              <div className="concepts-empty-state">
                <div className="design-preview-icon">
                  <Palette size={36} strokeWidth={1.4} />
                </div>

                <h3>No Design Concepts Yet</h3>

                <p>
                  Start creating design ideas for this project.
                  Your concepts will be saved in this workspace.
                </p>

                <button
                  type="button"
                  className="new-project-btn"
                  onClick={openConceptForm}
                >
                  <Plus size={17} />
                  Create First Concept
                </button>
              </div>
            )}

          </div>

        </section>

      ) : (

        /* Projects List */
        <section className="projects-table-section">

          <div className="projects-table-heading">

            <div>
              <h3>Project Design Studio</h3>
              <p>
                Select a project to manage its interior designs.
              </p>
            </div>

            <span className="project-count">
              {filteredProjects.length} Projects
            </span>

          </div>

          {/* Search */}
          <div className="project-toolbar">

            <div className="project-search">
              <Search size={17} />

              <input
                type="text"
                placeholder="Search projects or clients..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

          </div>

          {/* Project Cards */}
          <div className="design-gallery">

            {filteredProjects.map((project) => (

              <div className="design-card" key={project.id}>

                <div className="design-preview">
                  <div className="design-preview-icon">
                    <Sofa size={42} strokeWidth={1.3} />
                  </div>

                  <span className="design-category">
                    {project.type || "Interior Design"}
                  </span>
                </div>

                <div className="design-card-content">

                  <div className="design-card-title">
                    <div>
                      <h3>{project.name}</h3>
                      <p>
                        {project.client || "No client assigned"}
                      </p>
                    </div>
                  </div>

                  <p className="design-description">
                    Project status: {project.status || "Not specified"}
                  </p>

                  <div className="design-card-actions">

                    <button
                      type="button"
                      onClick={() => setSelectedProject(project)}
                    >
                      <Palette size={15} />
                      Open Workspace
                    </button>

                  </div>

                </div>

              </div>

            ))}

            {filteredProjects.length === 0 && (

              <div className="no-projects">
                {projects.length === 0
                  ? "No projects available. Add a project first."
                  : "No matching projects found. Try another search."}
              </div>

            )}

          </div>

        </section>

      )}

    </main>
  );
}
