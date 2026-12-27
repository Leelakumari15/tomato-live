const express = require("express");
const router = express.Router();

const {
  findNearestRider
} = require("../controllers/dispatchController");

/**
 * @swagger
 * /api/dispatch/nearest-rider:
 *   post:
 *     summary: Find and assign the nearest available rider
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - orderId
 *             properties:
 *               orderId:
 *                 type: integer
 *                 example: 8
 *     responses:
 *       200:
 *         description: Nearest rider assigned successfully
 *       404:
 *         description: Order or available rider not found
 *       409:
 *         description: Order already assigned
 */

// Find nearest available rider
router.post("/nearest-rider", findNearestRider);

module.exports = router;