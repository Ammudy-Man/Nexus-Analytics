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

const analyticsData = [
  { month: "Jan", revenue: 4000, users: 1200 },
  { month: "Feb", revenue: 6500, users: 1800 },
  { month: "Mar", revenue: 5000, users: 1600 },
  { month: "Apr", revenue: 8000, users: 2500 },
  { month: "May", revenue: 7000, users: 3000 },
  { month: "Jun", revenue: 9500, users: 3800 },
];

function Analytics() {
  return (
    <div className="analytics-page">
      <div className="analytics-heading">
        <div>
          <h2>Performance Analytics</h2>
          <p>Monitor your business performance and growth.</p>
        </div>
      </div>

      <div className="analytics-stats">
        <div className="analytics-metric">
          <p>Total Revenue</p>
          <h2>$40,000</h2>
          <span>+18.5% this period</span>
        </div>

        <div className="analytics-metric">
          <p>Total Visitors</p>
          <h2>13,900</h2>
          <span>+12.8% this period</span>
        </div>

        <div className="analytics-metric">
          <p>Average Revenue</p>
          <h2>$6,667</h2>
          <span>+9.4% this period</span>
        </div>
      </div>

      <div className="analytics-panel">
        <h3>Revenue and User Growth</h3>

        <ResponsiveContainer width="100%" height={350}>
          <LineChart data={analyticsData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#263247" />

            <XAxis dataKey="month" stroke="#94a3b8" />
            <YAxis stroke="#94a3b8" />

            <Tooltip />
            <Legend />

            <Line
              type="monotone"
              dataKey="revenue"
              stroke="#818cf8"
              strokeWidth={3}
              name="Revenue"
            />

            <Line
              type="monotone"
              dataKey="users"
              stroke="#34d399"
              strokeWidth={3}
              name="Users"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default Analytics;
