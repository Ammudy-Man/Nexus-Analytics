import { useEffect, useState } from "react";

const reportsData = [
  {
    id: 1,
    name: "Monthly Revenue Report",
    date: "Dec 01, 2026",
    type: "Revenue",
    status: "Completed",
  },
  {
    id: 2,
    name: "User Growth Report",
    date: "Dec 05, 2026",
    type: "Users",
    status: "Completed",
  },
  {
    id: 3,
    name: "Sales Performance Report",
    date: "Dec 08, 2026",
    type: "Sales",
    status: "Processing",
  },
  {
    id: 4,
    name: "Customer Activity Report",
    date: "Dec 10, 2026",
    type: "Customers",
    status: "Completed",
  },
];

function downloadReport(report) {
  const rows = [
    ["Report Name", "Type", "Date", "Status"],
    [report.name, report.type, report.date, report.status],
  ];

  const csv = rows
    .map((row) =>
      row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(","),
    )
    .join("\r\n");

  const blob = new Blob(["\uFEFF", csv], {
    type: "text/csv;charset=utf-8",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const fileName = report.name
    .replace(/[^a-z0-9]+/gi, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase();

  link.href = url;
  link.download = (fileName || `report-${report.id}`) + ".csv";
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function Reports() {
  const [selectedReport, setSelectedReport] = useState(null);

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setSelectedReport(null);
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    if (!selectedReport) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setSelectedReport(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedReport]);

  const filteredReports = reportsData.filter((report) => {
    const query = searchTerm.trim().toLowerCase();

    return [report.name, report.type, report.status, report.date].some(
      (value) => value.toLowerCase().includes(query),
    );
  });

  return (
    <div className="reports-page">
      <div className="reports-heading">
        <div>
          <h2>Reports Overview</h2>
          <p>Manage and monitor your business reports.</p>
        </div>
      </div>

      <div className="reports-panel">
        <h3>Recent Reports</h3>

        <input
          type="search"
          aria-label="Search reports"
          placeholder="Search by name, type, status, or date"
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          style={{
            width: "100%",
            maxWidth: "360px",
            padding: "10px 12px",
            marginBottom: "18px",
            background: "#0b1220",
            border: "1px solid #263247",
            borderRadius: "6px",
            color: "#e2e8f0",
          }}
        />

        <div className="reports-table-wrapper">
          <table className="reports-table">
            <thead>
              <tr>
                <th>Report Name</th>
                <th>Type</th>
                <th>Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredReports.map((report) => (
                <tr key={report.id}>
                  <td>{report.name}</td>
                  <td>{report.type}</td>
                  <td>{report.date}</td>
                  <td>
                    <span
                      className={`report-status ${report.status.toLowerCase()}`}
                    >
                      {report.status}
                    </span>
                  </td>
                  <td>
                    <button
                      className="report-action"
                      onClick={() => setSelectedReport(report)}
                    >
                      View
                    </button>
                    <button
                      className="report-action"
                      onClick={() => downloadReport(report)}
                      style={{ marginLeft: "8px" }}
                    >
                      Download CSV
                    </button>
                  </td>
                </tr>
              ))}

              {filteredReports.length === 0 && (
                <tr>
                  <td
                    colSpan="5"
                    style={{ textAlign: "center", color: "#94a3b8" }}
                  >
                    No reports found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedReport && (
        <div
          className="report-modal-overlay"
          onClick={() => setSelectedReport(null)}
        >
          <div
            className="report-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="report-modal-header">
              <h2>Report Details</h2>

              <button
                className="modal-close"
                onClick={() => setSelectedReport(null)}
              >
                &times;
              </button>
            </div>

            <div className="report-modal-content">
              <p>
                <strong>Report Name:</strong> {selectedReport.name}
              </p>

              <p>
                <strong>Report Type:</strong> {selectedReport.type}
              </p>

              <p>
                <strong>Date:</strong> {selectedReport.date}
              </p>

              <p>
                <strong>Status:</strong> {selectedReport.status}
              </p>
            </div>

            <button
              className="report-action"
              onClick={() => setSelectedReport(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Reports;
