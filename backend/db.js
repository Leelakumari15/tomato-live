
const { Pool } = require("pg");
require("dotenv").config();

const pool = new Pool({
  user: "postgres",
  host: "localhost",
  database: "tomato_live",
  password: process.env.DB_PASSWORD,
  port: 5432,
});

pool.on("connect", () => {
  console.log("PostgreSQL database connected!");
});

pool.on("error", (err) => {
  console.error("Database error:", err.message);
});

module.exports = pool;
