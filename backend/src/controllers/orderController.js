
const pool = require("../config/db");

// Create New Order with Idempotency
const createOrder = async (req, res) => {
  const idempotencyKey = req.headers["idempotency-key"];

  console.log("Received Idempotency Key:", idempotencyKey);

  try {
    const {
      customer_name,
      customer_phone,
      pickup_address,
      delivery_address,
      total_amount
    } = req.body;

    // Check existing order
    if (idempotencyKey) {
      const existingOrder = await pool.query(
        "SELECT * FROM orders WHERE idempotency_key = $1",
        [idempotencyKey]
      );

      if (existingOrder.rows.length > 0) {
        return res.status(200).json({
          message: "Order already created. Returning existing order.",
          order: existingOrder.rows[0]
        });
      }
    }

    // Create new order
    const result = await pool.query(
      `INSERT INTO orders
      (customer_name, customer_phone, pickup_address, delivery_address, total_amount, idempotency_key)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *`,
      [
        customer_name,
        customer_phone,
        pickup_address,
        delivery_address,
        total_amount,
        idempotencyKey || null
      ]
    );

    res.status(201).json({
      message: "Order created successfully!",
      order: result.rows[0]
    });

  } catch (error) {
    if (error.code === "23505" && idempotencyKey) {
      const existingOrder = await pool.query(
        "SELECT * FROM orders WHERE idempotency_key = $1",
        [idempotencyKey]
      );

      if (existingOrder.rows.length > 0) {
        return res.status(200).json({
          message: "Order already created. Returning existing order.",
          order: existingOrder.rows[0]
        });
      }
    }

    res.status(500).json({
      message: "Failed to create order",
      error: error.message
    });
  }
};

// Get All Orders
const getAllOrders = async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM orders ORDER BY created_at DESC"
    );

    res.status(200).json({
      success: true,
      totalOrders: result.rows.length,
      orders: result.rows
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// Update Order Status with State Machine
const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { order_status } = req.body;

    const statusFlow = {
      PLACED: "CONFIRMED",
      CONFIRMED: "PREPARING",
      PREPARING: "READY",
      READY: "PICKED_UP",
      PICKED_UP: "DELIVERED"
    };

    if (!Object.values(statusFlow).includes(order_status)) {
      return res.status(400).json({
        message: "Invalid order status"
      });
    }

    const currentOrder = await pool.query(
      "SELECT order_status FROM orders WHERE id = $1",
      [id]
    );

    if (currentOrder.rows.length === 0) {
      return res.status(404).json({
        message: "Order not found"
      });
    }

    const currentStatus = currentOrder.rows[0].order_status;

    if (statusFlow[currentStatus] !== order_status) {
      return res.status(400).json({
        message: "Invalid status transition",
        currentStatus,
        requestedStatus: order_status
      });
    }

    const result = await pool.query(
      `UPDATE orders
       SET order_status = $1, updated_at = NOW()
       WHERE id = $2
       RETURNING *`,
      [order_status, id]
    );

    res.status(200).json({
      message: "Order status updated successfully!",
      order: result.rows[0]
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update order status",
      error: error.message
    });
  }
};

// Get Single Order
const getOrderById = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      "SELECT * FROM orders WHERE id = $1",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Order not found"
      });
    }

    res.status(200).json({
      message: "Order fetched successfully!",
      order: result.rows[0]
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch order",
      error: error.message
    });
  }
};

module.exports = {
  createOrder,
  getAllOrders,
  getOrderById,
  updateOrderStatus
};
