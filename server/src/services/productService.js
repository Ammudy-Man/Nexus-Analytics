import pool from "../config/db.js";

export async function getAllProducts({ search, category, page, limit }) {
  const conditions = [];
  const values = [];

  if (search) {
    conditions.push("(name LIKE ? OR sku LIKE ?)");
    const term = `%${search}%`;
    values.push(term, term);
  }

  if (category) {
    conditions.push("category = ?");
    values.push(category);
  }

  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

  const offset = (page - 1) * limit;

  const [products] = await pool.execute(
    `SELECT id, name, sku, category, price, stock,
            created_at, updated_at
     FROM products
     ${where}
     ORDER BY created_at DESC
     LIMIT ? OFFSET ?`,
    [...values, limit, offset],
  );

  const [countResult] = await pool.execute(
    `SELECT COUNT(*) AS total
     FROM products
     ${where}`,
    values,
  );

  return {
    products,
    pagination: {
      page,
      limit,
      total: countResult[0].total,
      totalPages: Math.ceil(countResult[0].total / limit),
    },
  };
}

export async function getProductById(id) {
  const [rows] = await pool.execute("SELECT * FROM products WHERE id = ?", [
    id,
  ]);

  return rows[0] || null;
}

export async function createProduct(data) {
  const { name, sku, category, price, stock } = data;

  const [result] = await pool.execute(
    `INSERT INTO products (name, sku, category, price, stock)
     VALUES (?, ?, ?, ?, ?)`,
    [name, sku || null, category || null, price, stock ?? 0],
  );

  return getProductById(result.insertId);
}

export async function updateProduct(id, data) {
  const { name, sku, category, price, stock } = data;

  const [result] = await pool.execute(
    `UPDATE products
     SET name = ?, sku = ?, category = ?, price = ?, stock = ?
     WHERE id = ?`,
    [name, sku || null, category || null, price, stock, id],
  );

  if (result.affectedRows === 0) return null;

  return getProductById(id);
}

export async function deleteProduct(id) {
  const [result] = await pool.execute("DELETE FROM products WHERE id = ?", [
    id,
  ]);

  return result.affectedRows > 0;
}
