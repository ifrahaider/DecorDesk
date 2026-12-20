
"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import {
  Package,
  Boxes,
  AlertTriangle,
  CircleCheck,
  Search,
  Plus,
  Pencil,
  Trash2,
  X,
} from "lucide-react";

const MATERIALS_API = "http://localhost:5000/api/materials";

const initialForm = {
  name: "",
  category: "Wood",
  supplier: "",
  price: "",
  quantity: "",
  unit: "Pieces",
  description: "",
};

const categories = [
  "Wood",
  "Tiles",
  "Paint",
  "Fabric",
  "Lighting",
  "Furniture",
  "Decor",
  "Other",
];

const units = [
  "Pieces",
  "Boxes",
  "Sheets",
  "Litres",
  "Metres",
  "Rolls",
  "Kg",
];

export default function Materials() {
  const [materials, setMaterials] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");

  const [showModal, setShowModal] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState(null);
  const [formData, setFormData] = useState(initialForm);

  // LOAD MATERIALS FROM MONGODB
  const loadMaterials = useCallback(async () => {
    try {
      const response = await fetch(MATERIALS_API, {
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error("Could not retrieve materials.");
      }

      const data = await response.json();

      setMaterials(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error loading materials:", error);
      alert(
        "Could not connect to the Materials API. Please make sure the backend is running."
      );
    } finally {
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    loadMaterials();

    window.addEventListener("focus", loadMaterials);

    return () => {
      window.removeEventListener("focus", loadMaterials);
    };
  }, [loadMaterials]);

  // STOCK STATUS
  const getStockStatus = (quantity) => {
    const amount = Number(quantity);

    if (amount === 0) return "Out of Stock";
    if (amount <= 5) return "Low Stock";

    return "In Stock";
  };

  // SUMMARY COUNTS
  const totalMaterials = materials.length;

  const inStockMaterials = materials.filter(
    (item) => Number(item.quantity) > 5
  ).length;

  const lowStockMaterials = materials.filter(
    (item) =>
      Number(item.quantity) > 0 &&
      Number(item.quantity) <= 5
  ).length;

  const outOfStockMaterials = materials.filter(
    (item) => Number(item.quantity) === 0
  ).length;

  // SEARCH AND FILTER
  const filteredMaterials = useMemo(() => {
    return materials.filter((item) => {
      const search = searchTerm.toLowerCase();

      const matchesSearch =
        (item.name || "").toLowerCase().includes(search) ||
        (item.supplier || "").toLowerCase().includes(search) ||
        (item.category || "").toLowerCase().includes(search);

      const matchesCategory =
        categoryFilter === "All" ||
        item.category === categoryFilter;

      return matchesSearch && matchesCategory;
    });
  }, [materials, searchTerm, categoryFilter]);

  // OPEN ADD MODAL
  const openAddModal = () => {
    setEditingMaterial(null);
    setFormData(initialForm);
    setShowModal(true);
  };

  // OPEN EDIT MODAL
  const openEditModal = (material) => {
    setEditingMaterial(material);

    setFormData({
      name: material.name || "",
      category: material.category || "Wood",
      supplier: material.supplier || "",
      price: material.price ?? "",
      quantity: material.quantity ?? "",
      unit: material.unit || "Pieces",
      description: material.description || "",
    });

    setShowModal(true);
  };

  // CLOSE MODAL
  const closeModal = () => {
    setShowModal(false);
    setEditingMaterial(null);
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

  // ADD OR UPDATE MATERIAL IN MONGODB
  const handleSubmit = async (e) => {
    e.preventDefault();

    const price = Number(formData.price);
    const quantity = Number(formData.quantity);

    if (
      !formData.name.trim() ||
      !formData.category ||
      formData.price === "" ||
      formData.quantity === "" ||
      !Number.isFinite(price) ||
      !Number.isFinite(quantity) ||
      price < 0 ||
      quantity < 0 ||
      !Number.isInteger(quantity)
    ) {
      alert("Please enter valid material details.");
      return;
    }

    const materialData = {
      name: formData.name.trim(),
      category: formData.category,
      supplier: formData.supplier.trim(),
      price,
      quantity,
      unit: formData.unit,
      description: formData.description.trim(),
    };

    try {
      setIsSaving(true);

      const url = editingMaterial
        ? `${MATERIALS_API}/${editingMaterial.id}`
        : MATERIALS_API;

      const method = editingMaterial ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(materialData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Could not save material."
        );
      }

      await loadMaterials();

      closeModal();
    } catch (error) {
      console.error("Error saving material:", error);

      alert(
        error.message ||
          "Could not save material. Please check your backend."
      );
    } finally {
      setIsSaving(false);
    }
  };

  // DELETE MATERIAL FROM MONGODB
  const deleteMaterial = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this material?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`${MATERIALS_API}/${id}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Could not delete material."
        );
      }

      await loadMaterials();
    } catch (error) {
      console.error("Error deleting material:", error);

      alert(
        error.message ||
          "Could not delete material. Please check your backend."
      );
    }
  };

  return (
    <main className="main-content projects-page materials-page">

      {/* SUMMARY CARDS */}
      <section className="project-stats">

        <div className="project-stat-card">
          <div className="project-stat-icon green">
            <Package size={21} />
          </div>
          <p>Total Materials</p>
          <h3>{totalMaterials}</h3>
          <span>All registered materials</span>
        </div>

        <div className="project-stat-card">
          <div className="project-stat-icon blue">
            <Boxes size={21} />
          </div>
          <p>In Stock</p>
          <h3>{inStockMaterials}</h3>
          <span>Materials available in stock</span>
        </div>

        <div className="project-stat-card">
          <div className="project-stat-icon gold">
            <AlertTriangle size={21} />
          </div>
          <p>Low Stock</p>
          <h3>{lowStockMaterials}</h3>
          <span>Materials needing restocking</span>
        </div>

        <div className="project-stat-card">
          <div className="project-stat-icon">
            <CircleCheck size={21} />
          </div>
          <p>Out of Stock</p>
          <h3>{outOfStockMaterials}</h3>
          <span>Materials currently unavailable</span>
        </div>

      </section>

      {/* MATERIALS TABLE SECTION */}
      <section className="projects-table-section">

        <div className="projects-table-heading">
          <div>
            <h3>All Materials</h3>
            <p>
              Manage your interior design materials and inventory.
            </p>
          </div>

          <div className="projects-heading-actions">
            <span className="project-count">
              {filteredMaterials.length} Materials
            </span>

            <button
              className="new-project-btn"
              onClick={openAddModal}
            >
              <Plus size={17} />
              Add Material
            </button>
          </div>
        </div>

        {/* SEARCH AND FILTER */}
        <div className="project-toolbar">

          <div className="project-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search materials or suppliers..."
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

        {/* MATERIALS TABLE */}
        <div className="projects-table-wrapper">

          <table className="projects-table">

            <thead>
              <tr>
                <th>MATERIAL</th>
                <th>CATEGORY</th>
                <th>SUPPLIER</th>
                <th>PRICE</th>
                <th>QUANTITY</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {!isLoaded ? (
                <tr>
                  <td colSpan="7">
                    <div className="no-projects">
                      <Package size={35} />
                      <h3>Loading Materials...</h3>
                      <p>Please wait while materials are retrieved.</p>
                    </div>
                  </td>
                </tr>
              ) : filteredMaterials.length > 0 ? (
                filteredMaterials.map((material) => {
                  const status = getStockStatus(material.quantity);

                  return (
                    <tr key={material.id}>
                      <td>
                        <div className="project-name-cell">
                          <div className="project-table-icon">
                            <Package size={18} />
                          </div>
                          <strong>{material.name}</strong>
                        </div>
                      </td>

                      <td>{material.category}</td>

                      <td>{material.supplier || "—"}</td>

                      <td className="budget-cell">
                        Rs.{" "}
                        {Number(material.price || 0).toLocaleString(
                          "en-PK"
                        )}
                      </td>

                      <td>
                        {material.quantity} {material.unit}
                      </td>

                      <td>
                        <span
                          className={`project-status ${
                            status === "In Stock"
                              ? "status-completed"
                              : status === "Low Stock"
                              ? "status-review"
                              : "status-progress"
                          }`}
                        >
                          {status}
                        </span>
                      </td>

                      <td>
                        <div className="project-actions">
                          <button
                            type="button"
                            title="Edit Material"
                            onClick={() => openEditModal(material)}
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            type="button"
                            title="Delete Material"
                            onClick={() => deleteMaterial(material.id)}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan="7">
                    <div className="no-projects">
                      <Package size={35} />
                      <h3>No Materials Found</h3>
                      <p>
                        {materials.length === 0
                          ? "Add your first material to manage your inventory."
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

      {/* ADD / EDIT MATERIAL MODAL */}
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
                  {editingMaterial
                    ? "Edit Material"
                    : "Add New Material"}
                </h3>
                <p>Enter the material details below.</p>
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
                <label>Material Name *</label>
                <input
                  type="text"
                  name="name"
                  placeholder="e.g. Oak Wood"
                  value={formData.name}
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
                  <label>Supplier</label>
                  <input
                    type="text"
                    name="supplier"
                    placeholder="Supplier name"
                    value={formData.supplier}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Price (PKR) *</label>
                  <input
                    type="number"
                    name="price"
                    min="0"
                    step="0.01"
                    placeholder="e.g. 2500"
                    value={formData.price}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Quantity *</label>
                  <input
                    type="number"
                    name="quantity"
                    min="0"
                    step="1"
                    placeholder="e.g. 10"
                    value={formData.quantity}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Unit</label>
                <select
                  name="unit"
                  value={formData.unit}
                  onChange={handleChange}
                >
                  {units.map((unit) => (
                    <option key={unit} value={unit}>
                      {unit}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  name="description"
                  placeholder="Add material details..."
                  value={formData.description}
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
                  disabled={isSaving}
                >
                  {isSaving
                    ? "Saving..."
                    : editingMaterial
                    ? "Update Material"
                    : "Save Material"}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </main>
  );
}
