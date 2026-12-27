const pool = require("../config/db");

// Register New Rider
const createRider = async (req, res) => {
  try {
    const { rider_name, rider_phone } = req.body;

    const result = await pool.query(
      `INSERT INTO riders (rider_name, rider_phone)
       VALUES ($1, $2)
       RETURNING *`,
      [rider_name, rider_phone]
    );

    res.status(201).json({
      message: "Rider registered successfully!",
      rider: result.rows[0]
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to register rider",
      error: error.message
    });
  }
};

// Update Rider GPS Location
const updateRiderLocation = async (req, res) => {
  try {
    const { id } = req.params;
    const { latitude, longitude } = req.body;

    if (
      typeof latitude !== "number" ||
      typeof longitude !== "number" ||
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {
      return res.status(400).json({
        message: "Valid latitude and longitude are required"
      });
    }

    const result = await pool.query(
      `UPDATE riders
       SET last_latitude = $1,
           last_longitude = $2,
           last_location_at = NOW(),
           updated_at = NOW(),
           is_online = TRUE
       WHERE id = $3
       RETURNING *`,
      [latitude, longitude, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Rider not found"
      });
    }

    res.status(200).json({
      message: "Rider location updated successfully!",
      rider: result.rows[0]
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update rider location",
      error: error.message
    });
  }
};

// Get Riders with Online/Offline Status
const getRiderStatus = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
        id,
        rider_name,
        is_online,
        last_latitude,
        last_longitude,
        last_location_at,
        CASE
          WHEN last_location_at IS NULL
            OR last_location_at < NOW() - INTERVAL '5 minutes'
          THEN 'OFFLINE'
          ELSE 'ONLINE'
        END AS live_status
       FROM riders`
    );

    res.status(200).json({
      message: "Rider status fetched successfully!",
      riders: result.rows
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch rider status",
      error: error.message
    });
  }
};

module.exports = {
  createRider,
  updateRiderLocation,
  getRiderStatus
};