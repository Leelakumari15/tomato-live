const pool = require("../config/db");

// Calculate distance between two GPS coordinates
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const toRadians = (degrees) => degrees * (Math.PI / 180);

  const earthRadiusKm = 6371;

  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
    Math.cos(toRadians(lat2)) *
    Math.sin(dLon / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return earthRadiusKm * c;
};

// Get Live Rider Location
const getLiveTracking = async (req, res) => {
  try {
    const { orderId } = req.params;

    const result = await pool.query(
      `SELECT
         o.id AS order_id,
         o.order_status,
         o.delivery_latitude,
         o.delivery_longitude,
         r.id AS rider_id,
         r.rider_name,
         r.last_latitude,
         r.last_longitude,
         r.last_location_at
       FROM orders o
       LEFT JOIN riders r ON o.rider_id = r.id
       WHERE o.id = $1`,
      [orderId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Order not found"
      });
    }


    const tracking = result.rows[0];

let distanceKm = null;
let etaMinutes = null;

if (
  tracking.last_latitude !== null &&
  tracking.last_longitude !== null &&
  tracking.delivery_latitude !== null &&
  tracking.delivery_longitude !== null
) {
  distanceKm = calculateDistance(
    Number(tracking.last_latitude),
    Number(tracking.last_longitude),
    Number(tracking.delivery_latitude),
    Number(tracking.delivery_longitude)
  );

  // Assumed average speed: 25 km/hour
  etaMinutes = Math.ceil((distanceKm / 25) * 60);
}

res.status(200).json({
  message: "Live tracking fetched successfully!",
  tracking,
  eta: {
    distanceKm: distanceKm === null ? null : Number(distanceKm.toFixed(2)),
    etaMinutes
  }
});

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch live tracking",
      error: error.message
    });
  }
};


// M5: Live Tracking using Server-Sent Events (SSE)
const streamLiveTracking = async (req, res) => {
  const { orderId } = req.params;

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  const sendLocation = async () => {
    try {
      const result = await pool.query(
        `SELECT
           o.id AS order_id,
           o.order_status,
           o.delivery_latitude,
           o.delivery_longitude,
           r.id AS rider_id,
           r.rider_name,
           r.last_latitude,
           r.last_longitude,
           r.last_location_at
         FROM orders o
         LEFT JOIN riders r ON o.rider_id = r.id
         WHERE o.id = $1`,
        [orderId]
      );

      if (result.rows.length === 0) {
        res.write(`data: ${JSON.stringify({
          message: "Order not found"
        })}\n\n`);

        clearInterval(timer);
        return res.end();
      }

      const tracking = result.rows[0];

let distanceKm = null;
let etaMinutes = null;

if (
  tracking.last_latitude !== null &&
  tracking.last_longitude !== null &&
  tracking.delivery_latitude !== null &&
  tracking.delivery_longitude !== null
) {
  distanceKm = calculateDistance(
    Number(tracking.last_latitude),
    Number(tracking.last_longitude),
    Number(tracking.delivery_latitude),
    Number(tracking.delivery_longitude)
  );

  etaMinutes = Math.ceil((distanceKm / 25) * 60);
}

res.write(`data: ${JSON.stringify({
  ...tracking,
  eta: {
    distanceKm: distanceKm === null ? null : Number(distanceKm.toFixed(2)),
    etaMinutes
  }
})}\n\n`);

    } catch (error) {
      clearInterval(timer);
      res.end();
    }
  };

  await sendLocation();

  const timer = setInterval(sendLocation, 3000);

  req.on("close", () => {
    clearInterval(timer);
  });
};


module.exports = {
  getLiveTracking,
  streamLiveTracking
};