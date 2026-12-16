import express from "express";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";
import pool from "./config/db.js";
import customerRoutes from "./routes/customerRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(helmet());

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
  }),
);

// Parse incoming JSON requests
app.use(express.json());

// Parse URL-encoded requests
app.use(express.urlencoded({ extended: true }));

// Routes must come after middleware
app.use("/api/customers", customerRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/dashboard", dashboardRoutes);
// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Nexus Analytics API is running!",
    timestamp: new Date().toISOString(),
  });
});
// Database health check
app.get("/api/health/db", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT 1 AS database_connection");

    res.status(200).json({
      success: true,
      message: "MySQL database connected successfully!",
      database: process.env.DB_NAME,
      result: rows[0],
    });
  } catch (error) {
    console.error("Database connection failed:", error.message);

    res.status(503).json({
      success: false,
      message: "Database connection failed.",
    });
  }
});

app.use((err, req, res, next) => {
  console.error("ERROR DETAILS:", err);
  console.error("ERROR CODE:", err.code);
  console.error("ERROR MESSAGE:", err.message);

  res.status(500).json({
    success: false,
    message: "An unexpected server error occurred.",
    ...(process.env.NODE_ENV !== "production" && {
      error: err.message,
      code: err.code,
    }),
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Nexus API running at http://localhost:${PORT}`);
});
