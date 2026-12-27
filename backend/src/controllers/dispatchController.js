const pool = require("../config/db");

// Find and Assign Nearest Available Rider Safely
const findNearestRider = async (req, res) => {
  const client = await pool.connect();

  try {
    const { order_id, latitude, longitude } = req.body;

    if (
      !order_id ||
      typeof latitude !== "number" ||
      typeof longitude !== "number"
    ) {
      return res.status(400).json({
        message: "order_id, latitude and longitude are required"
      });
    }

    if (
      latitude < -90 || latitude > 90 ||
      longitude < -180 || longitude > 180
    ) {
      return res.status(400).json({
        message: "Invalid latitude or longitude"
      });
    }

    await client.query("BEGIN");

    // Lock the order to prevent duplicate assignment
    const orderResult = await client.query(
      `SELECT * FROM orders
       WHERE id = $1
       FOR UPDATE`,
      [order_id]
    );

    if (orderResult.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({
        message: "Order not found"
      });
    }

    if (orderResult.rows[0].rider_id !== null) {
      await client.query("ROLLBACK");
      return res.status(409).json({
        message: "Order already assigned to a rider"
      });
    }

    // Find and lock nearest available rider
    const result = await client.query(
      `SELECT
         r.id,
         r.rider_name,
         r.last_latitude,
         r.last_longitude,
         (
           6371 * acos(
             LEAST(1, GREATEST(-1,
               cos(radians($1)) *
               cos(radians(r.last_latitude)) *
               cos(radians(r.last_longitude) - radians($2)) +
               sin(radians($1)) *
               sin(radians(r.last_latitude))
             ))
           )
         ) AS distance_km
       FROM riders r
       WHERE r.is_online = TRUE
         AND r.last_location_at >= NOW() - INTERVAL '5 minutes'
         AND r.last_latitude IS NOT NULL
         AND r.last_longitude IS NOT NULL
         AND NOT EXISTS (
           SELECT 1 FROM orders o
           WHERE o.rider_id = r.id
             AND o.order_status NOT IN ('DELIVERED', 'CANCELLED')
         )
       ORDER BY distance_km ASC
       LIMIT 1
       FOR UPDATE OF r SKIP LOCKED`,
      [latitude, longitude]
    );

    if (result.rows.length === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({
        message: "No available online riders found"
      });
    }

    const rider = result.rows[0];

    const assignment = await client.query(
      `UPDATE orders
       SET rider_id = $1,
           updated_at = NOW()
       WHERE id = $2
       RETURNING *`,
      [rider.id, order_id]
    );

    await client.query("COMMIT");

    res.status(200).json({
      message: "Rider assigned to order successfully!",
      order: assignment.rows[0],
      rider
    });

  } catch (error) {
    await client.query("ROLLBACK");

    res.status(500).json({
      message: "Failed to assign rider",
      error: error.message
    });

  } finally {
    client.release();
  }
};

module.exports = { findNearestRider };