const express = require("express");
const router = express.Router();

const { getOrderSupport } = require("../controllers/supportController");
const authenticateToken = require("../middleware/authMiddleware");

/**
 * @swagger
 * /api/support/{orderId}:
 *   get:
 *     summary: Get AI order support
 *     description: Provides order-related support information to the authenticated customer.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: orderId
 *         required: true
 *         schema:
 *           type: integer
 *       - in: query
 *         name: question
 *         required: false
 *         schema:
 *           type: string
 *         description: Customer support question
 *     responses:
 *       200:
 *         description: Support response generated
 *       401:
 *         description: Authentication required
 *       404:
 *         description: Order not found
 */

// Get Order Support
router.get("/:orderId", authenticateToken, getOrderSupport);

module.exports = router;