import pool from "../config/db.js";

export async function getAllCustomers({ search, status, page, limit }) {
  const conditions = [];
  const values = [];

  if (search) {
    conditions.push("(name LIKE ? OR email LIKE ? OR company LIKE ?)");
    const term = `%${search}%`;
    values.push(term, term, term);
  }

  if (status) {
    conditions.push("status = ?");
    values.push(status);
  }

  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

  const offset = (page - 1) * limit;

  const [customers] = await pool.execute(
    `SELECT id, name, email, phone, company, status, created_at
     FROM customers
     ${where}
     ORDER BY created_at DESC
     LIMIT ? OFFSET ?`,
    [...values, limit, offset],
  );

  const [countResult] = await pool.execute(
    `SELECT COUNT(*) AS total FROM customers ${where}`,
    values,
  );

  return {
    customers,
    pagination: {
      page,
      limit,
      total: countResult[0].total,
      totalPages: Math.ceil(countResult[0].total / limit),
    },
  };
}

export async function getCustomerById(id) {
  const [rows] = await pool.execute("SELECT * FROM customers WHERE id = ?", [
    id,
  ]);

  return rows[0] || null;
}

export async function createCustomer(data) {
  const { name, email, phone, company, status } = data;

  const [result] = await pool.execute(
    `INSERT INTO customers (name, email, phone, company, status)
     VALUES (?, ?, ?, ?, ?)`,
    [name, email || null, phone || null, company || null, status || "active"],
  );

  return getCustomerById(result.insertId);
}

export async function updateCustomer(id, data) {
  const { name, email, phone, company, status } = data;

  const [result] = await pool.execute(
    `UPDATE customers
     SET name = ?, email = ?, phone = ?, company = ?, status = ?
     WHERE id = ?`,
    [
      name,
      email || null,
      phone || null,
      company || null,
      status || "active",
      id,
    ],
  );

  if (result.affectedRows === 0) return null;

  return getCustomerById(id);
}

export async function deleteCustomer(id) {
  const [result] = await pool.execute("DELETE FROM customers WHERE id = ?", [
    id,
  ]);

  return result.affectedRows > 0;
}
