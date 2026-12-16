import pool from "../config/db.js";
import { randomBytes } from "crypto";

function createOrderNumber() {
  return `NEX-${Date.now()}-${randomBytes(3).toString("hex").toUpperCase()}`;
}

export async function getAllOrders({ search, status, page, limit }) {
  const conditions = [];
  const values = [];

  if (search) {
    conditions.push("(o.order_number LIKE ? OR c.name LIKE ?)");

    const term = `%${search}%`;
    values.push(term, term);
  }

  if (status) {
    conditions.push("o.status = ?");
    values.push(status);
  }

  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

  const offset = (page - 1) * limit;

  const [orders] = await pool.execute(
    `SELECT
       o.id,
       o.order_number,
       o.customer_id,
       c.name AS customer_name,
       o.status,
       o.subtotal,
       o.tax,
       o.total,
       o.order_date
     FROM orders o
     JOIN customers c ON c.id = o.customer_id
     ${where}
     ORDER BY o.order_date DESC
     LIMIT ? OFFSET ?`,
    [...values, limit, offset],
  );

  const [countResult] = await pool.execute(
    `SELECT COUNT(*) AS total
     FROM orders o
     JOIN customers c ON c.id = o.customer_id
     ${where}`,
    values,
  );

  return {
    orders,
    pagination: {
      page,
      limit,
      total: countResult[0].total,
      totalPages: Math.ceil(countResult[0].total / limit),
    },
  };
}

export async function getOrderById(id) {
  const [orders] = await pool.execute(
    `SELECT
       o.*,
       c.name AS customer_name,
       c.email AS customer_email
     FROM orders o
     JOIN customers c ON c.id = o.customer_id
     WHERE o.id = ?`,
    [id],
  );

  if (!orders.length) return null;

  const [items] = await pool.execute(
    `SELECT
       oi.id,
       oi.product_id,
       p.name AS product_name,
       p.sku,
       oi.quantity,
       oi.unit_price,
       oi.line_total
     FROM order_items oi
     JOIN products p ON p.id = oi.product_id
     WHERE oi.order_id = ?`,
    [id],
  );

  return {
    ...orders[0],
    items,
  };
}

export async function createOrder(data) {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const { customerId, items, taxRate = 0 } = data;

    // Verify customer
    const [customers] = await connection.execute(
      "SELECT id FROM customers WHERE id = ? FOR UPDATE",
      [customerId],
    );

    if (!customers.length) {
      throw new Error("Customer not found.");
    }

    // Combine duplicate product IDs
    const quantities = new Map();

    for (const item of items) {
      quantities.set(
        item.productId,
        (quantities.get(item.productId) || 0) + item.quantity,
      );
    }

    let subtotal = 0;
    const orderItems = [];

    // Lock products and verify stock
    for (const [productId, quantity] of quantities) {
      const [products] = await connection.execute(
        `SELECT id, name, price, stock
         FROM products
         WHERE id = ?
         FOR UPDATE`,
        [productId],
      );

      if (!products.length) {
        throw new Error(`Product ${productId} not found.`);
      }

      const product = products[0];

      if (product.stock < quantity) {
        throw new Error(
          `Insufficient stock for ${product.name}. Available: ${product.stock}.`,
        );
      }

      const unitPrice = Number(product.price);
      const lineTotal = unitPrice * quantity;

      subtotal += lineTotal;

      orderItems.push({
        productId,
        quantity,
        unitPrice,
        lineTotal,
      });
    }

    subtotal = Number(subtotal.toFixed(2));

    const tax = Number((subtotal * (taxRate / 100)).toFixed(2));

    const total = Number((subtotal + tax).toFixed(2));

    // Create order
    const orderNumber = createOrderNumber();

    const [orderResult] = await connection.execute(
      `INSERT INTO orders
       (order_number, customer_id, status, subtotal, tax, total)
       VALUES (?, ?, 'pending', ?, ?, ?)`,
      [orderNumber, customerId, subtotal, tax, total],
    );

    const orderId = orderResult.insertId;

    // Insert order items and deduct inventory
    for (const item of orderItems) {
      await connection.execute(
        `INSERT INTO order_items
         (order_id, product_id, quantity, unit_price, line_total)
         VALUES (?, ?, ?, ?, ?)`,
        [
          orderId,
          item.productId,
          item.quantity,
          item.unitPrice,
          item.lineTotal,
        ],
      );

      await connection.execute(
        `UPDATE products
         SET stock = stock - ?
         WHERE id = ?`,
        [item.quantity, item.productId],
      );
    }

    await connection.commit();

    return getOrderById(orderId);
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function updateOrderStatus(id, newStatus) {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [orders] = await connection.execute(
      "SELECT id, status FROM orders WHERE id = ? FOR UPDATE",
      [id],
    );

    if (!orders.length) {
      throw new Error("Order not found.");
    }

    const currentStatus = orders[0].status;

    if (currentStatus === newStatus) {
      await connection.commit();
      return getOrderById(id);
    }

    const allowedTransitions = {
      pending: ["processing", "cancelled"],
      processing: ["completed", "cancelled"],
      completed: [],
      cancelled: [],
    };

    if (!allowedTransitions[currentStatus].includes(newStatus)) {
      throw new Error(
        `Cannot change order status from ${currentStatus} to ${newStatus}.`,
      );
    }

    if (newStatus === "cancelled") {
      const [items] = await connection.execute(
        `SELECT product_id, quantity
         FROM order_items
         WHERE order_id = ?`,
        [id],
      );

      for (const item of items) {
        await connection.execute(
          `UPDATE products
           SET stock = stock + ?
           WHERE id = ?`,
          [item.quantity, item.product_id],
        );
      }
    }

    await connection.execute("UPDATE orders SET status = ? WHERE id = ?", [
      newStatus,
      id,
    ]);

    await connection.commit();

    return getOrderById(id);
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}
