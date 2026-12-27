const express = require("express");
const router = express.Router();

const {
  createOrder,
  getAllOrders,
  getOrderById,
  updateOrderStatus
} = require("../controllers/orderController");

/**
 * @swagger
 * /api/orders:
 *   get:
 *     summary: Get all orders
 *     responses:
 *       200:
 *         description: Orders fetched successfully
 *   post:
 *     summary: Create a new order
 *     parameters:
 *       - in: header
 *         name: Idempotency-Key
 *         schema:
 *           type: string
 *         required: false
 *         description: Prevents duplicate order creation
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - customer_name
 *               - customer_phone
 *               - pickup_address
 *               - delivery_address
 *               - total_amount
 *             properties:
 *               customer_name:
 *                 type: string
 *               customer_phone:
 *                 type: string
 *               pickup_address:
 *                 type: string
 *               delivery_address:
 *                 type: string
 *               total_amount:
 *                 type: number
 *     responses:
 *       201:
 *         description: Order created
 *       200:
 *         description: Existing order returned
 *
 * /api/orders/{id}:
 *   get:
 *     summary: Get order by ID
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Order found
 *       404:
 *         description: Order not found
 *
 * /api/orders/{id}/status:
 *   post:
 *     summary: Update order status
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - order_status
 *             properties:
 *               order_status:
 *                 type: string
 *                 enum: [CONFIRMED, PREPARING, READY, PICKED_UP, DELIVERED]
 *     responses:
 *       200:
 *         description: Order status updated
 *       400:
 *         description: Invalid status transition
 *       404:
 *         description: Order not found
 */

// Get All Orders
router.get("/", getAllOrders);

// Update Order Status
router.post("/:id/status", updateOrderStatus);

// Create New Order
router.post("/", createOrder);

// Get Single Order
router.get("/:id", getOrderById);

module.exports = router;