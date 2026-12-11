const customersData = [
  {
    id: 1,
    name: "Abebe Kebede",
    email: "abebe@example.com",
    orders: 24,
    spent: "$2,450",
    status: "Active",
  },
  {
    id: 2,
    name: "Sara Mohammed",
    email: "sara@example.com",
    orders: 18,
    spent: "$1,850",
    status: "Active",
  },
  {
    id: 3,
    name: "Dawit Tesfaye",
    email: "dawit@example.com",
    orders: 8,
    spent: "$750",
    status: "Inactive",
  },
  {
    id: 4,
    name: "Hana Ahmed",
    email: "hana@example.com",
    orders: 32,
    spent: "$3,200",
    status: "Active",
  },
  {
    id: 5,
    name: "Yonas Alemu",
    email: "yonas@example.com",
    orders: 12,
    spent: "$980",
    status: "Active",
  },
];

function Customers() {
  return (
    <div className="customers-page">
      <div className="customers-heading">
        <div>
          <h2>Customer Management</h2>
          <p>Manage and monitor your customer information.</p>
        </div>
        <span className="customer-count">{customersData.length} Customers</span>
      </div>

      <div className="customers-panel">
        <div className="customers-table-wrapper">
          <table className="customers-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Email</th>
                <th>Orders</th>
                <th>Total Spent</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {customersData.map((customer) => (
                <tr key={customer.id}>
                  <td>{customer.name}</td>
                  <td>{customer.email}</td>
                  <td>{customer.orders}</td>
                  <td>{customer.spent}</td>
                  <td>
                    <span
                      className={`customer-status ${customer.status.toLowerCase()}`}
                    >
                      {customer.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Customers;
