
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
  ImagePlus,
  Upload,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const PROJECTS_API = "http://localhost:5000/api/projects";
const CONCEPTS_API = "http://localhost:5000/api/design-concepts";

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
  const [previewConcept, setPreviewConcept] = useState(null);

  const [formData, setFormData] = useState({
    title: "",
    style: "Modern",
    description: "",
    image: "",
  });

  // Load projects and design concepts from MongoDB
  useEffect(() => {
    async function loadData() {
      try {
        const [projectsResponse, conceptsResponse] =
          await Promise.all([
            fetch(PROJECTS_API, { cache: "no-store" }),
            fetch(CONCEPTS_API, { cache: "no-store" }),
          ]);

        if (!projectsResponse.ok || !conceptsResponse.ok) {
          throw new Error("Could not load Design Studio data.");
        }

        const [projectsData, conceptsData] = await Promise.all([
          projectsResponse.json(),
          conceptsResponse.json(),
        ]);

        setProjects(
          Array.isArray(projectsData) ? projectsData : []
        );

        setConcepts(
          Array.isArray(conceptsData) ? conceptsData : []
        );
      } catch (error) {
        console.error("Design Studio loading error:", error);
        alert(
          "Could not load Design Studio data. Check your backend."
        );
      } finally {
        setIsLoaded(true);
      }
    }

    loadData();

    window.addEventListener("focus", loadData);

    return () => {
      window.removeEventListener("focus", loadData);
    };
  }, []);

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

  // Statistics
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

  // Concepts for selected project only
  const projectConcepts = selectedProject
    ? concepts.filter(
        (concept) =>
          String(concept.projectId) ===
          String(selectedProject.id)
      )
    : [];

  // Concepts for image preview (same project only)
  const previewConcepts = previewConcept
    ? concepts.filter(
        (concept) =>
          String(concept.projectId) ===
            String(previewConcept.projectId) &&
          Boolean(concept.image)
      )
    : [];

  const previewIndex = previewConcepts.findIndex(
    (concept) =>
      String(concept.id) === String(previewConcept?.id)
  );

  // Navigate between concepts
  function navigatePreview(direction) {
    if (previewConcepts.length <= 1 || previewIndex < 0) return;

    const nextIndex =
      (previewIndex + direction + previewConcepts.length) %
      previewConcepts.length;

    setPreviewConcept(previewConcepts[nextIndex]);
  }

  // Reset form
  function resetConceptForm() {
    setFormData({
      title: "",
      style: "Modern",
      description: "",
      image: "",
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
      image: "",
    });

    setShowConceptForm(true);
  }

  // Compress uploaded image before storing it
  function handleImageUpload(e) {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image file.");
      e.target.value = "";
      return;
    }

    const maxFileSize = 10 * 1024 * 1024;

    if (file.size > maxFileSize) {
      alert("Please select an image smaller than 10 MB.");
      e.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      const image = new Image();

      image.onload = () => {
        const maxDimension = 1000;

        let width = image.width;
        let height = image.height;

        if (width > maxDimension || height > maxDimension) {
          const scale = Math.min(
            maxDimension / width,
            maxDimension / height
          );

          width = Math.round(width * scale);
          height = Math.round(height * scale);
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;

        const context = canvas.getContext("2d");

        if (!context) {
          alert("Unable to process this image.");
          return;
        }

        context.drawImage(image, 0, 0, width, height);

        const compressedImage = canvas.toDataURL(
          "image/jpeg",
          0.75
        );

        setFormData((previousData) => ({
          ...previousData,
          image: compressedImage,
        }));
      };

      image.onerror = () => {
        alert("Unable to read this image.");
      };

      image.src = reader.result;
    };

    reader.onerror = () => {
      alert("Unable to upload this image.");
    };

    reader.readAsDataURL(file);
  }

  // Remove uploaded image
  function removeImage() {
    setFormData((previousData) => ({
      ...previousData,
      image: "",
    }));
  }

  // Save or update concept in MongoDB
  async function handleSaveConcept(e) {
    e.preventDefault();

    if (!selectedProject) return;

    const conceptData = {
      projectId: selectedProject.id,
      title: formData.title.trim(),
      style: formData.style,
      description: formData.description.trim(),
      image: formData.image,
    };

    try {
      const isEditing = Boolean(editingConceptId);

      const response = await fetch(
        isEditing
          ? `${CONCEPTS_API}/${editingConceptId}`
          : CONCEPTS_API,
        {
          method: isEditing ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(conceptData),
        }
      );

      if (!response.ok) {
        let errorMessage = "Could not save design concept.";

        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorMessage;
        } catch {
          // Keep the default error message.
        }

        throw new Error(errorMessage);
      }

      // Refresh concepts from MongoDB
      const conceptsResponse = await fetch(CONCEPTS_API, {
        cache: "no-store",
      });

      if (!conceptsResponse.ok) {
        throw new Error("Could not refresh design concepts.");
      }

      const updatedConcepts = await conceptsResponse.json();

      setConcepts(
        Array.isArray(updatedConcepts) ? updatedConcepts : []
      );

      resetConceptForm();

      alert(
        isEditing
          ? "Design concept updated successfully!"
          : "Design concept saved successfully!"
      );
    } catch (error) {
      console.error("Error saving design concept:", error);
      alert("Could not save design concept. " + error.message);
    }
  }

  // Edit concept
  function handleEditConcept(concept) {
    setEditingConceptId(concept.id);

    setFormData({
      title: concept.title || "",
      style: concept.style || "Modern",
      description: concept.description || "",
      image: concept.image || "",
    });

    setShowConceptForm(true);
  }

  // Delete concept from MongoDB
  async function handleDeleteConcept(conceptId) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this design concept?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(
        `${CONCEPTS_API}/${conceptId}`,
        {
          method: "DELETE",
        }
      );

      if (!response.ok) {
        throw new Error("Could not delete design concept.");
      }

      // Refresh concepts from MongoDB
      const conceptsResponse = await fetch(CONCEPTS_API, {
        cache: "no-store",
      });

      if (!conceptsResponse.ok) {
        throw new Error("Could not refresh design concepts.");
      }

      const updatedConcepts = await conceptsResponse.json();

      setConcepts(
        Array.isArray(updatedConcepts) ? updatedConcepts : []
      );

      if (previewConcept?.id === conceptId) {
        setPreviewConcept(null);
      }

      alert("Design concept deleted successfully!");
    } catch (error) {
      console.error("Error deleting concept:", error);
      alert(error.message);
    }
  }

  // Find latest concept image for a project
  function getProjectThumbnailConcept(projectId) {
    const projectImageConcepts = concepts
      .filter(
        (concept) =>
          String(concept.projectId) === String(projectId) &&
          concept.image
      )
      .sort(
        (a, b) =>
          new Date(b.updatedAt || 0) -
          new Date(a.updatedAt || 0)
      );

    return projectImageConcepts[0] || null;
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

      {/* Loading State */}
      {!isLoaded ? (
        <section className="projects-table-section">
          <div className="no-projects">
            Loading Design Studio...
          </div>
        </section>
      ) : (

        <>
          {/* Selected Project Workspace */}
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
                        Add the details and reference image for your concept.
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
                          placeholder="e.g. Minimalist Kitchen"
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

                    {/* Image Upload */}
                    <div className="concept-form-field">
                      <label>Design Reference Image</label>

                      <label className="concept-image-upload">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                        />

                        <Upload size={20} />

                        <span>
                          {formData.image
                            ? "Choose another image"
                            : "Click to upload an image"}
                        </span>

                        <small>PNG, JPG, WEBP · Maximum 10 MB</small>
                      </label>

                      {formData.image && (
                        <div className="concept-image-preview">
                          <img
                            src={formData.image}
                            alt="Design concept preview"
                          />

                          <button
                            type="button"
                            className="remove-concept-image"
                            onClick={removeImage}
                          >
                            <X size={15} />
                            Remove Image
                          </button>
                        </div>
                      )}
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

                    {concept.image ? (
                      <div className="concept-card-image">
                        <button
                          type="button"
                          className="image-preview-trigger"
                          onClick={() => setPreviewConcept(concept)}
                          title="View full image"
                        >
                          <img
                            src={concept.image}
                            alt={concept.title}
                          />
                        </button>
                      </div>
                    ) : (
                      <div className="concept-card-image-placeholder">
                        <ImagePlus size={35} />
                        <span>No design image</span>
                      </div>
                    )}

                    <div className="concept-card-content">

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

                {filteredProjects.map((project) => {

                  const thumbnailConcept =
                    getProjectThumbnailConcept(project.id);

                  return (
                    <div className="design-card" key={project.id}>

                      <div className="design-preview">

                        {thumbnailConcept ? (
                          <button
                            type="button"
                            className="image-preview-trigger project-thumbnail-trigger"
                            onClick={() =>
                              setPreviewConcept(thumbnailConcept)
                            }
                            title="View design preview"
                          >
                            <img
                              src={thumbnailConcept.image}
                              alt={`${project.name} design`}
                              className="design-project-thumbnail"
                            />
                          </button>
                        ) : (
                          <div className="design-preview-icon">
                            <Sofa size={42} strokeWidth={1.3} />
                          </div>
                        )}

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
                  );
                })}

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
        </>
      )}

      {/* Full Image Preview Modal - Side by Side */}
      {previewConcept && (
        <div
          className="concept-preview-overlay"
          onClick={() => setPreviewConcept(null)}
        >
          <div
            className="concept-preview-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="concept-preview-close"
              onClick={() => setPreviewConcept(null)}
              aria-label="Close preview"
            >
              <X size={22} />
            </button>

            {/* Left Side: Image */}
            <div
              className="concept-preview-image"
              style={{ position: "relative" }}
            >
              <img
                src={previewConcept.image}
                alt={previewConcept.title}
              />

              {/* Previous Arrow */}
              {previewConcepts.length > 1 && (
                <button
                  type="button"
                  onClick={() => navigatePreview(-1)}
                  aria-label="Previous concept"
                  style={{
                    position: "absolute",
                    left: "15px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    width: "42px",
                    height: "42px",
                    borderRadius: "50%",
                    border: "none",
                    background: "#D9C6A5",
                    color: "#263B32",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                    boxShadow: "0 2px 10px rgba(0,0,0,0.2)",
                  }}
                >
                  <ChevronLeft size={25} />
                </button>
              )}

              {/* Next Arrow */}
              {previewConcepts.length > 1 && (
                <button
                  type="button"
                  onClick={() => navigatePreview(1)}
                  aria-label="Next concept"
                  style={{
                    position: "absolute",
                    right: "15px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    width: "42px",
                    height: "42px",
                    borderRadius: "50%",
                    border: "none",
                    background: "#D9C6A5",
                    color: "#263B32",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                    boxShadow: "0 2px 10px rgba(0,0,0,0.2)",
                  }}
                >
                  <ChevronRight size={25} />
                </button>
              )}

              {/* Concept Counter */}
              {previewConcepts.length > 1 && (
                <span
                  style={{
                    position: "absolute",
                    bottom: "15px",
                    left: "50%",
                    transform: "translateX(-50%)",
                    background: "#263B32",
                    color: "#F7F5EF",
                    padding: "6px 13px",
                    borderRadius: "20px",
                    fontSize: "12px",
                    fontWeight: 600,
                  }}
                >
                  {previewIndex + 1} / {previewConcepts.length}
                </span>
              )}
            </div>

            {/* Right Side: Details */}
            <div className="concept-preview-details">

              <span className="concept-preview-label">
                Design Concept
              </span>

              <span className="concept-style-tag">
                {previewConcept.style}
              </span>

              <h2>{previewConcept.title}</h2>

              <div className="concept-preview-divider" />

              <span className="concept-preview-label">
                Description
              </span>

              <p>{previewConcept.description}</p>

              <div className="concept-preview-divider" />

              <span className="concept-preview-label">
                Project
              </span>

              <p>
                {projects.find(
                  (project) =>
                    String(project.id) ===
                    String(previewConcept.projectId)
                )?.name || "Project"}
              </p>

            </div>
          </div>
        </div>
      )}

    </main>
  );
}
