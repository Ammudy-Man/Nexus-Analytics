import { useEffect, useState } from "react";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const currency = (value) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(Number(value || 0));

// Generate the current month and previous five months.
function getLastSixMonths(monthlyRevenue = []) {
  const revenueMap = new Map(
    monthlyRevenue.map((item) => [
      item.monthKey,
      {
        revenue: Number(item.revenue || 0),
        orders: Number(item.orders || 0),
      },
    ]),
  );

  const today = new Date();

  return Array.from({ length: 6 }, (_, index) => {
    const date = new Date(today.getFullYear(), today.getMonth() - 5 + index, 1);

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const monthKey = `${year}-${month}`;

    const values = revenueMap.get(monthKey) || {
      revenue: 0,
      orders: 0,
    };

    return {
      monthKey,
      month: date.toLocaleDateString("en-US", {
        month: "short",
        year: "2-digit",
      }),
      revenue: values.revenue,
      orders: values.orders,
    };
  });
}

export default function Analytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadAnalytics() {
      try {
        const response = await fetch(`${API_URL}/dashboard`);
        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Analytics unavailable.");
        }

        setData(result);
      } catch (err) {
        setError(err.message || "Failed to load analytics.");
      } finally {
        setLoading(false);
      }
    }

    loadAnalytics();
  }, []);

  if (loading) {
    return <div className="analytics-card">Loading analytics...</div>;
  }

  if (error) {
    return <div className="analytics-card">{error}</div>;
  }

  const stats = data.stats;
  const chartData = getLastSixMonths(data.monthlyRevenue);

  return (
    <div className="analytics-page">
      <div className="analytics-heading">
        <div>
          <h2>Performance Analytics</h2>
          <p>Monitor your actual business performance.</p>
        </div>
      </div>

      {/* Performance Metrics */}
      <div className="analytics-stats">
        <div className="analytics-metric">
          <p>Total Revenue</p>
          <h2>{currency(stats.totalRevenue)}</h2>
          <span>Completed orders</span>
        </div>

        <div className="analytics-metric">
          <p>Total Orders</p>
          <h2>{stats.totalOrders}</h2>
          <span>All order statuses</span>
        </div>

        <div className="analytics-metric">
          <p>Average Order Value</p>
          <h2>{currency(stats.averageOrderValue)}</h2>
          <span>Completed orders</span>
        </div>
      </div>

      {/* Revenue and Order Performance */}
      <div className="analytics-panel">
        <h3>Revenue and Order Performance</h3>

        <ResponsiveContainer width="100%" height={350}>
          <LineChart
            data={chartData}
            margin={{ top: 15, right: 20, left: 10, bottom: 5 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#263247"
              vertical={false}
            />

            <XAxis
              dataKey="month"
              stroke="#94a3b8"
              tickLine={false}
              axisLine={{ stroke: "#475569" }}
            />

            {/* Revenue axis */}
            <YAxis
              yAxisId="revenue"
              orientation="left"
              stroke="#818cf8"
              tickFormatter={(value) => `$${value}`}
              tickLine={false}
              axisLine={false}
              width={75}
            />

            {/* Completed orders axis */}
            <YAxis
              yAxisId="orders"
              orientation="right"
              stroke="#34d399"
              allowDecimals={false}
              tickLine={false}
              axisLine={false}
              width={45}
            />

            <Tooltip
              contentStyle={{
                backgroundColor: "#111827",
                border: "1px solid #263247",
                borderRadius: "10px",
                color: "#e5e7eb",
              }}
              labelStyle={{
                color: "#94a3b8",
                marginBottom: "6px",
              }}
              formatter={(value, name) => {
                if (name === "Revenue") {
                  return [currency(value), name];
                }

                return [value, name];
              }}
            />

            <Legend />

            <Line
              yAxisId="revenue"
              type="monotone"
              dataKey="revenue"
              name="Revenue"
              stroke="#818cf8"
              strokeWidth={3}
              dot={{ r: 4, fill: "#818cf8" }}
              activeDot={{ r: 7 }}
            />

            <Line
              yAxisId="orders"
              type="monotone"
              dataKey="orders"
              name="Completed Orders"
              stroke="#34d399"
              strokeWidth={3}
              dot={{ r: 4, fill: "#34d399" }}
              activeDot={{ r: 7 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
