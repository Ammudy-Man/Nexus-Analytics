function StatCard({ title, value, change, icon }) {
  return (
    <div className="stat-card">
      <div className="stat-card-header">
        <h3>{title}</h3>
        <span>{icon}</span>
      </div>

      <h2>{value}</h2>

      <p className="stat-change">{change}</p>
    </div>
  );
}

export default StatCard;
