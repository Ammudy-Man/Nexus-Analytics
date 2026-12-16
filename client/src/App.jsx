import { useState, useEffect, useCallback } from "react";
import "./App.css";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import Sidebar from "./components/Sidebar";
import StatCard from "./components/StatCard";
import Analytics from "./components/Analytics";
import Reports from "./components/Reports";
import Customers from "./components/Customers";
import Settings from "./components/Settings";
import Products from "./components/Products";
import Orders from "./components/Orders";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const currency = (value) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(Number(value || 0));

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/dashboard`);
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Failed to load dashboard.");
      }

      setDashboard(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const DashboardContent = () => {
    if (loading) {
      return <div className="analytics-card">Loading dashboard...</div>;
    }

    if (error) {
      return (
        <div className="analytics-card">
          <p>{error}</p>
          <button onClick={fetchDashboard}>Retry</button>
        </div>
      );
    }

    if (!dashboard) return null;

    const { stats, monthlyRevenue, recentOrders } = dashboard;

    const monthlyData = monthlyRevenue.map((item) => ({
      ...item,
      month: new Date(`${item.monthKey}-01T00:00:00`).toLocaleDateString(
        "en-US",
        { month: "short" },
      ),
      revenue: Number(item.revenue),
    }));

    return (
      <>
        <div className="stats-grid">
          <StatCard
            title="Total Revenue"
            value={currency(stats.totalRevenue)}
            change="From completed orders"
            icon="💰"
          />

          <StatCard
            title="Total Customers"
            value={stats.totalCustomers}
            change="Registered customers"
            icon="👥"
          />

          <StatCard
            title="Total Orders"
            value={stats.totalOrders}
            change="All order statuses"
            icon="📦"
          />

          <StatCard
            title="Products in Stock"
            value={stats.totalStock}
            change={`${stats.totalProducts} products`}
            icon="📈"
          />
        </div>

        <div className="analytics-card">
          <h3>Monthly Revenue</h3>

          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={monthlyData}>
              <defs>
                <linearGradient
                  id="revenueGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="5%" stopOpacity={0.35} />
                  <stop offset="95%" stopOpacity={0} />
                </linearGradient>
              </defs>

              <CartesianGrid strokeDasharray="3 3" stroke="#263247" />
              <XAxis dataKey="month" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip formatter={(value) => currency(value)} />

              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#818cf8"
                fill="url(#revenueGradient)"
                strokeWidth={3}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="analytics-card">
          <h3>Recent Orders</h3>

          {recentOrders.length === 0 ? (
            <p>No orders available.</p>
          ) : (
            <div className="recent-orders-list">
              {recentOrders.map((order) => (
                <div className="recent-order-row" key={order.id}>
                  <div>
                    <strong>{order.order_number}</strong>
                    <p>{order.customer_name}</p>
                  </div>

                  <div>
                    <strong>{currency(order.total)}</strong>
                    <p className={`order-status ${order.status}`}>
                      {order.status}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="analytics-card">
          <h3>Average Order Value</h3>
          <h2>{currency(stats.averageOrderValue)}</h2>
        </div>
      </>
    );
  };

  const OtherPageContent = () => {
    if (activePage === "Analytics") return <Analytics />;
    if (activePage === "Reports") return <Reports />;
    if (activePage === "Customers") return <Customers />;
    if (activePage === "Settings") return <Settings />;
    if (activePage === "Products") return <Products />;
    if (activePage === "Orders") return <Orders />;

    return null;
  };

  return (
    <div className="dashboard">
      <Sidebar activePage={activePage} setActivePage={setActivePage} />

      <main className="main-content">
        <header className="topbar">
          <div>
            <h2>
              {activePage === "Dashboard" ? "Dashboard Overview" : activePage}
            </h2>

            <p>Welcome back! Here's what's happening today.</p>
          </div>

          <button className="date-button">December 2026 ▾</button>
        </header>

        {activePage === "Dashboard" ? (
          <DashboardContent />
        ) : (
          <OtherPageContent />
        )}
      </main>
    </div>
  );
}

export default App;
