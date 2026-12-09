const activities = [
  {
    id: 1,
    user: "Abebe Kebede",
    action: "completed a purchase",
    amount: "$250",
    time: "2 minutes ago",
  },
  {
    id: 2,
    user: "Sara Ahmed",
    action: "created a new account",
    amount: "",
    time: "15 minutes ago",
  },
  {
    id: 3,
    user: "John Smith",
    action: "purchased a subscription",
    amount: "$99",
    time: "1 hour ago",
  },
  {
    id: 4,
    user: "Mekdes Alemu",
    action: "completed a purchase",
    amount: "$450",
    time: "3 hours ago",
  },
];

function RecentActivity() {
  return (
    <div className="activity-card">
      <h3>Recent Activity</h3>

      <div className="activity-list">
        {activities.map((activity) => (
          <div className="activity-item" key={activity.id}>
            <div>
              <strong>{activity.user}</strong>
              <p>{activity.action}</p>
            </div>

            <div className="activity-details">
              <strong>{activity.amount}</strong>
              <span>{activity.time}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default RecentActivity;
