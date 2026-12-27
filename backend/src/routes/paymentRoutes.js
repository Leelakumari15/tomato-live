const express = require("express");
const router = express.Router();

const {
  verifyWebhookSignature,
  handlePaymentWebhook
} = require("../controllers/paymentController");

/**
 * @swagger
 * /api/payments/webhook:
 *   post:
 *     summary: Receive and verify Razorpay payment webhook
 *     description: Verifies the HMAC-SHA256 signature and prevents duplicate webhook events.
 *     parameters:
 *       - in: header
 *         name: x-razorpay-signature
 *         required: true
 *         schema:
 *           type: string
 *         description: HMAC-SHA256 signature
 *       - in: header
 *         name: x-razorpay-event-id
 *         required: false
 *         schema:
 *           type: string
 *         description: Unique webhook event ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             description: Razorpay webhook event payload
 *     responses:
 *       200:
 *         description: Webhook received or duplicate ignored
 *       400:
 *         description: Invalid webhook signature
 */

// Razorpay Payment Webhook
router.post(
  "/webhook",
  verifyWebhookSignature,
  handlePaymentWebhook
);

module.exports = router;