const express = require("express");
const cors = require("cors");
require("dotenv").config();

const pool = require("./src/config/db");
const orderRoutes = require("./src/routes/orderRoutes");
const riderRoutes = require("./src/routes/riderRoutes");
const dispatchRoutes = require("./src/routes/dispatchRoutes");
const trackingRoutes = require("./src/routes/trackingRoutes");
const paymentRoutes = require("./src/routes/paymentRoutes");
const authRoutes = require("./src/routes/authRoutes");
const supportRoutes = require("./src/routes/supportRoutes");
const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./src/config/swagger");

const app = express();

app.use(cors());
app.use("/api/payments/webhook", express.raw({ type: "application/json" }));
app.use(express.json());
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use("/api-docs/", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.get("/api-docs.json", (req, res) => res.json(swaggerSpec));
app.use("/api/orders", orderRoutes);
app.use("/api/riders", riderRoutes);
app.use("/api/dispatch", dispatchRoutes);
app.use("/api/tracking", trackingRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/support", supportRoutes);
console.log("Orders route registered!");

// Test route
app.get("/", (req, res) => {
  res.json({
    message: "Tomato Live Backend is running!",
    database: "Connected"
  });
});

// Database test route
app.get("/api/health", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW()");
    res.json({
      status: "OK",
      database: "Connected",
      time: result.rows[0].now
    });
  } catch (error) {
    res.status(500).json({
      status: "Error",
      message: "Database connection failed"
    });
  }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Tomato Live server running on port ${PORT}`);
});