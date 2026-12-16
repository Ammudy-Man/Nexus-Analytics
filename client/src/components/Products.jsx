import { useCallback, useEffect, useState } from "react";
import {
  Search,
  Plus,
  RefreshCw,
  Edit,
  Trash2,
  Package,
  AlertTriangle,
  X,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const API_URL = `${import.meta.env.VITE_API_URL || "http://localhost:5000/api"}/products`;

const initialForm = {
  name: "",
  sku: "",
  category: "",
  price: "",
  stock: "0",
};

function Products() {
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams({
        page: pagination.page,
        limit: pagination.limit,
      });

      if (search.trim()) params.set("search", search.trim());
      if (category) params.set("category", category);

      const response = await fetch(`${API_URL}?${params}`);
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to load products.");
      }

      setProducts(data.products || []);
      setPagination((previous) => ({
        ...previous,
        ...(data.pagination || {}),
      }));
    } catch (err) {
      setError(err.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.limit, search, category]);

  useEffect(() => {
    const timeout = setTimeout(fetchProducts, 300);
    return () => clearTimeout(timeout);
  }, [fetchProducts]);

  const openCreateModal = () => {
    setEditingProduct(null);
    setForm(initialForm);
    setModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setForm({
      name: product.name || "",
      sku: product.sku || "",
      category: product.category || "",
      price: String(product.price ?? ""),
      stock: String(product.stock ?? 0),
    });
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;
    setModalOpen(false);
    setEditingProduct(null);
    setForm(initialForm);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");

    const payload = {
      name: form.name.trim(),
      sku: form.sku.trim() || null,
      category: form.category.trim() || null,
      price: Number(form.price),
      stock: Number(form.stock),
    };

    try {
      const url = editingProduct ? `${API_URL}/${editingProduct.id}` : API_URL;

      const response = await fetch(url, {
        method: editingProduct ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to save product.");
      }

      closeModal();
      await fetchProducts();
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (product) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${product.name}"?`,
    );

    if (!confirmed) return;

    setError("");

    try {
      const response = await fetch(`${API_URL}/${product.id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to delete product.");
      }

      if (products.length === 1 && pagination.page > 1) {
        setPagination((previous) => ({
          ...previous,
          page: previous.page - 1,
        }));
      } else {
        await fetchProducts();
      }
    } catch (err) {
      setError(err.message || "Something went wrong.");
    }
  };

  const handleSearch = (value) => {
    setSearch(value);
    setPagination((previous) => ({ ...previous, page: 1 }));
  };

  const handleCategory = (value) => {
    setCategory(value);
    setPagination((previous) => ({ ...previous, page: 1 }));
  };

  const formatCurrency = (value) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(Number(value || 0));

  const lowStockCount = products.filter(
    (product) => Number(product.stock) <= 5,
  ).length;

  return (
    <section className="products-page">
      <div className="products-header">
        <div>
          <h1>Products</h1>
          <p>Manage your products, inventory, and pricing.</p>
        </div>

        <div className="products-header-actions">
          <button
            className="products-refresh-btn"
            onClick={fetchProducts}
            disabled={loading}
            aria-label="Refresh products"
          >
            <RefreshCw size={17} />
          </button>

          <button className="products-add-btn" onClick={openCreateModal}>
            <Plus size={18} />
            Add Product
          </button>
        </div>
      </div>

      <div className="products-summary">
        <div className="products-summary-card">
          <div className="products-summary-icon">
            <Package size={21} />
          </div>
          <div>
            <span>Total Products</span>
            <h2>{pagination.total}</h2>
          </div>
        </div>

        <div className="products-summary-card">
          <div className="products-summary-icon warning">
            <AlertTriangle size={21} />
          </div>
          <div>
            <span>Low Stock on This Page</span>
            <h2>{lowStockCount}</h2>
          </div>
        </div>
      </div>

      <div className="products-toolbar">
        <div className="products-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search products or SKU..."
            value={search}
            onChange={(event) => handleSearch(event.target.value)}
          />
        </div>

        <select
          className="products-category-filter"
          value={category}
          onChange={(event) => handleCategory(event.target.value)}
        >
          <option value="">All Categories</option>
          {Array.from(
            new Set(
              products.map((product) => product.category).filter(Boolean),
            ),
          ).map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div className="products-error">
          <AlertTriangle size={17} />
          {error}
        </div>
      )}

      <div className="products-table-container">
        <table className="products-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>SKU</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan="7" className="products-empty">
                  Loading products...
                </td>
              </tr>
            ) : products.length === 0 ? (
              <tr>
                <td colSpan="7" className="products-empty">
                  <Package size={30} />
                  <strong>No products found</strong>
                  <span>Add a product or change your search.</span>
                </td>
              </tr>
            ) : (
              products.map((product) => {
                const stock = Number(product.stock);
                const status =
                  stock === 0
                    ? "Out of Stock"
                    : stock <= 5
                      ? "Low Stock"
                      : "In Stock";

                return (
                  <tr key={product.id}>
                    <td>
                      <div className="products-name-cell">
                        <div className="products-item-icon">
                          <Package size={18} />
                        </div>
                        <strong>{product.name}</strong>
                      </div>
                    </td>
                    <td>{product.sku || "—"}</td>
                    <td>{product.category || "Uncategorized"}</td>
                    <td>{formatCurrency(product.price)}</td>
                    <td>{stock}</td>
                    <td>
                      <span
                        className={`products-status ${
                          stock === 0 ? "out" : stock <= 5 ? "low" : "in"
                        }`}
                      >
                        {status}
                      </span>
                    </td>
                    <td>
                      <div className="products-actions">
                        <button
                          className="products-edit-btn"
                          onClick={() => openEditModal(product)}
                          aria-label={`Edit ${product.name}`}
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          className="products-delete-btn"
                          onClick={() => handleDelete(product)}
                          aria-label={`Delete ${product.name}`}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <div className="products-pagination">
        <span>
          Showing {products.length} of {pagination.total} products
        </span>

        <div>
          <button
            disabled={pagination.page <= 1 || loading}
            onClick={() =>
              setPagination((previous) => ({
                ...previous,
                page: previous.page - 1,
              }))
            }
          >
            <ChevronLeft size={17} />
          </button>

          <span>
            {pagination.page} / {Math.max(pagination.totalPages, 1)}
          </span>

          <button
            disabled={pagination.page >= pagination.totalPages || loading}
            onClick={() =>
              setPagination((previous) => ({
                ...previous,
                page: previous.page + 1,
              }))
            }
          >
            <ChevronRight size={17} />
          </button>
        </div>
      </div>

      {modalOpen && (
        <div className="products-modal-overlay" onMouseDown={closeModal}>
          <div
            className="products-modal"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="products-modal-header">
              <div>
                <h2>{editingProduct ? "Edit Product" : "Add New Product"}</h2>
                <p>
                  {editingProduct
                    ? "Update the product information."
                    : "Enter the details for your new product."}
                </p>
              </div>

              <button onClick={closeModal} disabled={saving}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>
                Product Name *
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="e.g. MacBook Pro 16"
                  required
                  maxLength={150}
                />
              </label>

              <label>
                SKU
                <input
                  name="sku"
                  value={form.sku}
                  onChange={handleChange}
                  placeholder="e.g. NEX-LAP-001"
                  maxLength={80}
                />
              </label>

              <label>
                Category
                <input
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  placeholder="e.g. Electronics"
                  maxLength={100}
                />
              </label>

              <div className="products-form-row">
                <label>
                  Price (USD) *
                  <input
                    name="price"
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.price}
                    onChange={handleChange}
                    required
                  />
                </label>

                <label>
                  Stock *
                  <input
                    name="stock"
                    type="number"
                    min="0"
                    step="1"
                    value={form.stock}
                    onChange={handleChange}
                    required
                  />
                </label>
              </div>

              <div className="products-modal-actions">
                <button
                  type="button"
                  className="products-cancel-btn"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="products-save-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingProduct
                      ? "Save Changes"
                      : "Create Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}

export default Products;
