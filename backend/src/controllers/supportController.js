const pool = require("../config/db");

const getOrderSupport = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { question = "status" } = req.query;
    const userId = req.user.id;

    if (!orderId || !/^\d+$/.test(orderId)) {
      return res.status(400).json({
        message: "Valid order ID is required"
      });
    }

    if (req.user.role !== "CUSTOMER") {
      return res.status(403).json({
        message: "Only customers can access this support endpoint"
      });
    }

    const result = await pool.query(
      `SELECT
         o.id,
         o.order_status,
         o.total_amount,
         o.created_at,
         r.rider_name,
         r.last_latitude,
         r.last_longitude
       FROM orders o
       JOIN users u ON u.id = $2
       LEFT JOIN riders r ON o.rider_id = r.id
       WHERE o.id = $1
       AND o.customer_phone = u.phone`,
      [orderId, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Order not found"
      });
    }

    const order = result.rows[0];
    const q = question.toLowerCase();

    let answer;

    if (q.includes("status")) {
      answer = `Your order #${order.id} is currently ${order.order_status}.`;
    } else if (q.includes("amount") || q.includes("price")) {
      answer = `Your order total amount is Rs. ${order.total_amount}.`;
    } else if (q.includes("rider")) {
      answer = order.rider_name
        ? `Your delivery rider is ${order.rider_name}.`
        : "A delivery rider has not been assigned yet.";
    } else if (q.includes("location")) {
      answer = order.last_latitude && order.last_longitude
        ? `Your rider's latest location is latitude ${order.last_latitude}, longitude ${order.last_longitude}.`
        : "Rider location is not available yet.";
    } else {
      answer = "I can help with order status, amount, rider details, and location.";
    }

    res.json({
      answer,
      orderId: order.id
    });

  } catch (error) {
    console.error("Support error:", error);
    res.status(500).json({
      message: "Customer support service failed"
    });
  }
};

module.exports = { getOrderSupport };