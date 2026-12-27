const express = require("express");
const router = express.Router();

const {
  getLiveTracking,
  streamLiveTracking
} = require("../controllers/trackingController");

/**
 * @swagger
 * /api/tracking/{orderId}:
 *   get:
 *     summary: Get live order tracking details
 *     parameters:
 *       - in: path
 *         name: orderId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Live tracking details fetched
 *       404:
 *         description: Order not found
 *
 * /api/tracking/{orderId}/stream:
 *   get:
 *     summary: Stream live order tracking using SSE
 *     parameters:
 *       - in: path
 *         name: orderId
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Server-Sent Events tracking stream
 */

// Get live tracking by order ID
router.get("/:orderId", getLiveTracking);

// SSE Live Tracking Stream
router.get("/:orderId/stream", streamLiveTracking);

module.exports = router;