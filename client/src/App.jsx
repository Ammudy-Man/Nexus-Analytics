import { useState } from "react";
import "./App.css";

import Sidebar from "./components/Sidebar";
import StatCard from "./components/StatCard";
import RevenueChart from "./components/RevenueChart";
import RecentActivity from "./components/RecentActivity";
import Analytics from "./components/Analytics";
import Reports from "./components/Reports";
import Customers from "./components/Customers";
import Settings from "./components/Settings";

function App() {
  // Store the currently selected page
  const [activePage, setActivePage] = useState("Dashboard");

  // Dashboard content
  const DashboardContent = () => (
    <>
      <div className="stats-grid">
        <StatCard
          title="Total Revenue"
          value="$24,500"
          change="+12.5% from last month"
          icon="💰"
        />

        <StatCard
          title="Total Users"
          value="8,549"
          change="+8.2% from last month"
          icon="👥"
        />

        <StatCard
          title="Total Orders"
          value="1,245"
          change="+15.3% from last month"
          icon="📦"
        />

        <StatCard
          title="Conversion Rate"
          value="3.65%"
          change="+2.4% from last month"
          icon="📈"
        />
      </div>

      <RevenueChart />
      <RecentActivity />
    </>
  );

  // Other page content
  const OtherPageContent = () => {
    if (activePage === "Analytics") {
      return <Analytics />;
    }

    if (activePage === "Reports") {
      return <Reports />;
    }
    if (activePage === "Customers") {
      return <Customers />;
    }
    if (activePage === "Settings") {
      return <Settings />;
    }

    return (
      <div className="analytics-card">
        <h2>{activePage}</h2>
        <p>
          Welcome to the {activePage} page. We're building this section next.
        </p>
      </div>
    );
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
