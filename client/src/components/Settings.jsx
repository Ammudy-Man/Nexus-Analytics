import { useState } from "react";

function Settings() {
  const [profile, setProfile] = useState({
    name: "Admin User",
    email: "admin@nexusanalytics.com",
    company: "Nexus Analytics",
  });

  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(true);

  const handleChange = (event) => {
    setProfile({
      ...profile,
      [event.target.name]: event.target.value,
    });
  };

  const handleSave = (event) => {
    event.preventDefault();
    alert("Settings saved successfully!");
  };

  return (
    <div className="settings-page">
      <div className="settings-heading">
        <h2>Account Settings</h2>
        <p>Manage your profile and application preferences.</p>
      </div>

      <form className="settings-panel" onSubmit={handleSave}>
        <h3>Profile Information</h3>

        <label>Full Name</label>
        <input name="name" value={profile.name} onChange={handleChange} />

        <label>Email Address</label>
        <input
          name="email"
          type="email"
          value={profile.email}
          onChange={handleChange}
        />

        <label>Company Name</label>
        <input name="company" value={profile.company} onChange={handleChange} />

        <div className="settings-divider"></div>

        <h3>Preferences</h3>

        <label className="settings-toggle">
          <span>Email Notifications</span>
          <input
            type="checkbox"
            checked={notifications}
            onChange={(e) => setNotifications(e.target.checked)}
          />
        </label>

        <label className="settings-toggle">
          <span>Dark Mode Preference</span>
          <input
            type="checkbox"
            checked={darkMode}
            onChange={(e) => setDarkMode(e.target.checked)}
          />
        </label>

        <button type="submit" className="settings-save">
          Save Changes
        </button>
      </form>
    </div>
  );
}

export default Settings;
