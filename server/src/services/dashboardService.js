import pool from "../config/db.js";

export async function getDashboardData() {
  const [stats] = await pool.execute(`
    SELECT
      (SELECT COALESCE(SUM(total), 0)
       FROM orders WHERE status = 'completed') AS totalRevenue,

      (SELECT COUNT(*) FROM orders) AS totalOrders,

      (SELECT COUNT(*) FROM customers) AS totalCustomers,

      (SELECT COUNT(*) FROM products) AS totalProducts,

      (SELECT COALESCE(SUM(stock), 0)
       FROM products) AS totalStock,

      (SELECT COALESCE(AVG(total), 0)
       FROM orders WHERE status = 'completed') AS averageOrderValue
  `);

  const [monthlyRevenue] = await pool.execute(`
    SELECT
      DATE_FORMAT(order_date, '%Y-%m') AS monthKey,
      SUM(total) AS revenue,
      COUNT(*) AS orders
    FROM orders
    WHERE status = 'completed'
      AND order_date >= DATE_SUB(CURDATE(), INTERVAL 5 MONTH)
    GROUP BY DATE_FORMAT(order_date, '%Y-%m')
    ORDER BY monthKey ASC
  `);

  const [recentOrders] = await pool.execute(`
    SELECT
      o.id,
      o.order_number,
      c.name AS customer_name,
      o.total,
      o.status,
      o.order_date
    FROM orders o
    JOIN customers c ON c.id = o.customer_id
    ORDER BY o.order_date DESC
    LIMIT 5
  `);

  return {
    stats: stats[0],
    monthlyRevenue,
    recentOrders,
  };
}
