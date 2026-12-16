import { useEffect, useState, useCallback } from "react";
import {
  Plus,
  Search,
  RefreshCw,
  Eye,
  X,
  Package,
  ShoppingCart,
  DollarSign,
  Clock,
  CheckCircle,
  XCircle,
  LoaderCircle,
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(Number(value || 0));

const formatDate = (date) =>
  new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

async function apiRequest(endpoint, options = {}) {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Something went wrong.");
  }

  return data;
}

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0,
  });

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState("");

  const [customerId, setCustomerId] = useState("");
  const [taxRate, setTaxRate] = useState(0);
  const [items, setItems] = useState([{ productId: "", quantity: 1 }]);

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams({
        page,
        limit: 10,
        search,
        status: statusFilter,
      });

      const data = await apiRequest(`/orders?${params}`);

      setOrders(data.orders);
      setPagination(data.pagination);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter]);

  const fetchFormData = async () => {
    try {
      const [customerData, productData] = await Promise.all([
        apiRequest("/customers?limit=100"),
        apiRequest("/products?limit=100"),
      ]);

      setCustomers(customerData.customers || []);
      setProducts(productData.products || []);
    } catch (err) {
      setActionError(err.message);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const openCreateModal = async () => {
    setActionError("");
    setCustomerId("");
    setTaxRate(0);
    setItems([{ productId: "", quantity: 1 }]);

    await fetchFormData();
    setShowCreateModal(true);
  };

  const addItem = () => {
    setItems([...items, { productId: "", quantity: 1 }]);
  };

  const removeItem = (index) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const updateItem = (index, field, value) => {
    setItems(
      items.map((item, i) =>
        i === index ? { ...item, [field]: value } : item,
      ),
    );
  };

  const calculateSubtotal = () =>
    items.reduce((sum, item) => {
      const product = products.find((p) => p.id === Number(item.productId));

      return (
        sum + (product ? Number(product.price) * Number(item.quantity) : 0)
      );
    }, 0);

  const subtotal = calculateSubtotal();
  const tax = subtotal * (Number(taxRate) / 100);
  const total = subtotal + tax;

  const createOrder = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setActionError("");

      const orderItems = items.map((item) => ({
        productId: Number(item.productId),
        quantity: Number(item.quantity),
      }));

      await apiRequest("/orders", {
        method: "POST",
        body: JSON.stringify({
          customerId: Number(customerId),
          items: orderItems,
          taxRate: Number(taxRate),
        }),
      });

      setShowCreateModal(false);
      setPage(1);
      await fetchOrders();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const viewOrder = async (id) => {
    try {
      setActionError("");
      const data = await apiRequest(`/orders/${id}`);
      setSelectedOrder(data.order);
    } catch (err) {
      setActionError(err.message);
    }
  };

  const changeStatus = async (id, status) => {
    const confirmed = window.confirm(
      `Are you sure you want to change this order to ${status}?`,
    );

    if (!confirmed) return;

    try {
      setActionError("");

      await apiRequest(`/orders/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });

      setSelectedOrder(null);
      await fetchOrders();
    } catch (err) {
      setActionError(err.message);
    }
  };

  const getStatusClass = (status) => `order-status ${status}`;

  const stats = [
    {
      label: "Total Orders",
      value: pagination.total,
      icon: ShoppingCart,
    },
    {
      label: "Pending Orders",
      value: orders.filter((o) => o.status === "pending").length,
      icon: Clock,
    },
    {
      label: "Completed Orders",
      value: orders.filter((o) => o.status === "completed").length,
      icon: CheckCircle,
    },
    {
      label: "Cancelled Orders",
      value: orders.filter((o) => o.status === "cancelled").length,
      icon: XCircle,
    },
  ];

  return (
    <div className="orders-page">
      <div className="page-header">
        <div>
          <h1>Orders Management</h1>
          <p>Manage customer orders and track their progress.</p>
        </div>

        <button className="primary-btn" onClick={openCreateModal}>
          <Plus size={18} />
          Create Order
        </button>
      </div>

      {actionError && (
        <div className="orders-alert">
          {actionError}
          <button onClick={() => setActionError("")}>
            <X size={16} />
          </button>
        </div>
      )}

      <div className="orders-stats">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div className="order-stat-card" key={stat.label}>
              <div>
                <span>{stat.label}</span>
                <h2>{stat.value}</h2>
              </div>
              <div className="order-stat-icon">
                <Icon size={22} />
              </div>
            </div>
          );
        })}
      </div>

      <div className="orders-toolbar">
        <div className="orders-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search order number or customer..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="processing">Processing</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>

        <button
          className="refresh-btn"
          onClick={fetchOrders}
          title="Refresh orders"
        >
          <RefreshCw size={18} />
        </button>
      </div>

      <div className="orders-table-container">
        {loading ? (
          <div className="orders-loading">
            <LoaderCircle className="spin" size={28} />
            <p>Loading orders...</p>
          </div>
        ) : error ? (
          <div className="orders-empty">
            <p>{error}</p>
            <button className="primary-btn" onClick={fetchOrders}>
              Try Again
            </button>
          </div>
        ) : orders.length === 0 ? (
          <div className="orders-empty">
            <Package size={42} />
            <h3>No orders found</h3>
            <p>Create an order to get started.</p>
          </div>
        ) : (
          <table className="orders-table">
            <thead>
              <tr>
                <th>Order Number</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td className="order-number">{order.order_number}</td>
                  <td>{order.customer_name}</td>
                  <td>{formatDate(order.order_date)}</td>
                  <td className="order-amount">
                    {formatCurrency(order.total)}
                  </td>
                  <td>
                    <span className={getStatusClass(order.status)}>
                      {order.status}
                    </span>
                  </td>
                  <td>
                    <button
                      className="icon-btn"
                      onClick={() => viewOrder(order.id)}
                      title="View order"
                    >
                      <Eye size={17} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="orders-pagination">
        <span>
          Showing {orders.length} of {pagination.total} orders
        </span>

        <div>
          <button disabled={page <= 1} onClick={() => setPage(page - 1)}>
            Previous
          </button>

          <span>
            Page {pagination.page} of {Math.max(1, pagination.totalPages)}
          </span>

          <button
            disabled={page >= pagination.totalPages}
            onClick={() => setPage(page + 1)}
          >
            Next
          </button>
        </div>
      </div>

      {/* CREATE ORDER MODAL */}

      {showCreateModal && (
        <div className="modal-overlay">
          <div className="orders-modal">
            <div className="modal-header">
              <div>
                <h2>Create New Order</h2>
                <p>Add customer and product information.</p>
              </div>

              <button
                className="icon-btn"
                onClick={() => setShowCreateModal(false)}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={createOrder}>
              <div className="form-group">
                <label>Customer</label>
                <select
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value)}
                  required
                >
                  <option value="">Select a customer</option>
                  {customers.map((customer) => (
                    <option key={customer.id} value={customer.id}>
                      {customer.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="order-items-heading">
                <h3>Order Items</h3>
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={addItem}
                >
                  <Plus size={15} />
                  Add Item
                </button>
              </div>

              {items.map((item, index) => (
                <div className="order-item-row" key={index}>
                  <select
                    value={item.productId}
                    onChange={(e) =>
                      updateItem(index, "productId", e.target.value)
                    }
                    required
                  >
                    <option value="">Select product</option>
                    {products.map((product) => (
                      <option
                        key={product.id}
                        value={product.id}
                        disabled={product.stock <= 0}
                      >
                        {product.name} — {formatCurrency(product.price)} (
                        {product.stock} available)
                      </option>
                    ))}
                  </select>

                  <input
                    type="number"
                    min="1"
                    placeholder="Qty"
                    value={item.quantity}
                    onChange={(e) =>
                      updateItem(index, "quantity", e.target.value)
                    }
                    required
                  />

                  <button
                    type="button"
                    className="remove-item-btn"
                    disabled={items.length === 1}
                    onClick={() => removeItem(index)}
                  >
                    <X size={17} />
                  </button>
                </div>
              ))}

              <div className="form-group">
                <label>Tax Rate (%)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  value={taxRate}
                  onChange={(e) => setTaxRate(e.target.value)}
                />
              </div>

              <div className="order-total-summary">
                <div>
                  <span>Subtotal</span>
                  <strong>{formatCurrency(subtotal)}</strong>
                </div>
                <div>
                  <span>Tax</span>
                  <strong>{formatCurrency(tax)}</strong>
                </div>
                <div className="grand-total">
                  <span>Total</span>
                  <strong>{formatCurrency(total)}</strong>
                </div>
              </div>

              {actionError && <div className="orders-alert">{actionError}</div>}

              <button
                type="submit"
                className="primary-btn modal-submit"
                disabled={saving}
              >
                {saving ? "Creating Order..." : "Create Order"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ORDER DETAILS MODAL */}

      {selectedOrder && (
        <div className="modal-overlay">
          <div className="orders-modal">
            <div className="modal-header">
              <div>
                <h2>Order Details</h2>
                <p>{selectedOrder.order_number}</p>
              </div>

              <button
                className="icon-btn"
                onClick={() => setSelectedOrder(null)}
              >
                <X size={20} />
              </button>
            </div>

            <div className="order-detail-info">
              <div>
                <span>Customer</span>
                <strong>{selectedOrder.customer_name}</strong>
              </div>
              <div>
                <span>Email</span>
                <strong>{selectedOrder.customer_email || "N/A"}</strong>
              </div>
              <div>
                <span>Order Date</span>
                <strong>{formatDate(selectedOrder.order_date)}</strong>
              </div>
              <div>
                <span>Status</span>
                <strong>
                  <span className={getStatusClass(selectedOrder.status)}>
                    {selectedOrder.status}
                  </span>
                </strong>
              </div>
            </div>

            <h3 className="detail-section-title">Products</h3>

            <div className="detail-items">
              {selectedOrder.items.map((item) => (
                <div className="detail-item" key={item.id}>
                  <div>
                    <strong>{item.product_name}</strong>
                    <span>
                      {item.quantity} × {formatCurrency(item.unit_price)}
                    </span>
                  </div>
                  <strong>{formatCurrency(item.line_total)}</strong>
                </div>
              ))}
            </div>

            <div className="order-total-summary">
              <div>
                <span>Subtotal</span>
                <strong>{formatCurrency(selectedOrder.subtotal)}</strong>
              </div>
              <div>
                <span>Tax</span>
                <strong>{formatCurrency(selectedOrder.tax)}</strong>
              </div>
              <div className="grand-total">
                <span>Total</span>
                <strong>{formatCurrency(selectedOrder.total)}</strong>
              </div>
            </div>

            <div className="order-status-actions">
              {selectedOrder.status === "pending" && (
                <>
                  <button
                    className="primary-btn"
                    onClick={() => changeStatus(selectedOrder.id, "processing")}
                  >
                    Start Processing
                  </button>
                  <button
                    className="danger-btn"
                    onClick={() => changeStatus(selectedOrder.id, "cancelled")}
                  >
                    Cancel Order
                  </button>
                </>
              )}

              {selectedOrder.status === "processing" && (
                <>
                  <button
                    className="primary-btn"
                    onClick={() => changeStatus(selectedOrder.id, "completed")}
                  >
                    Complete Order
                  </button>
                  <button
                    className="danger-btn"
                    onClick={() => changeStatus(selectedOrder.id, "cancelled")}
                  >
                    Cancel Order
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
