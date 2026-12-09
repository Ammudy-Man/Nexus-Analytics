import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const data = [
  { month: "Jan", revenue: 4000 },
  { month: "Feb", revenue: 6500 },
  { month: "Mar", revenue: 5000 },
  { month: "Apr", revenue: 8000 },
  { month: "May", revenue: 7000 },
  { month: "Jun", revenue: 9500 },
];

function RevenueChart() {
  return (
    <div className="chart-card">
      <h3>Revenue Overview</h3>

      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#333" />

          <XAxis dataKey="month" stroke="#aaa" />
          <YAxis stroke="#aaa" />

          <Tooltip />

          <Bar dataKey="revenue" fill="#6366f1" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export default RevenueChart;
