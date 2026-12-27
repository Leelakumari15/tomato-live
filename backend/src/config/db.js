const { Pool } = require("pg");

require("dotenv").config({
  path: require("path").resolve(__dirname, "../../.env")
});

const pool = process.env.DATABASE_URL
  ? new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: false }
    })
  : new Pool({
      user: "postgres",
      host: "localhost",
      database: "tomato_live",
      password: process.env.DB_PASSWORD,
      port: 5432
    });

module.exports = pool;
