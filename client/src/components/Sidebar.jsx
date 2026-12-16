import {
  LayoutDashboard,
  BarChart3,
  FileText,
  Users,
  Settings,
  LogOut,
  Package,
  ShoppingCart,
} from "lucide-react";

function Sidebar({ activePage, setActivePage }) {
  const menuItems = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Analytics", icon: BarChart3 },
    { name: "Reports", icon: FileText },
    { name: "Customers", icon: Users },
    { name: "Orders", icon: ShoppingCart },
    { name: "Products", icon: Package },
    { name: "Settings", icon: Settings },
  ];

  return (
    <aside className="sidebar">
      <h2 className="logo">
        Nexus<span>.</span>
      </h2>

      <p className="menu-title">MAIN MENU</p>

      <nav>
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.name}
              className={activePage === item.name ? "active" : ""}
              onClick={() => setActivePage(item.name)}
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </button>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        <div className="avatar">A</div>

        <div>
          <strong>Admin User</strong>
          <small>Administrator</small>
        </div>

        <LogOut size={18} />
      </div>
    </aside>
  );
}

export default Sidebar;
