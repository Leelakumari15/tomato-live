const crypto = require("crypto");
const pool = require("../config/db");

// Handle Verified Payment Webhook + Duplicate Protection
const handlePaymentWebhook = async (req, res) => {
  try {
    const event = JSON.parse(req.body.toString("utf8"));

    const eventKey =
      req.headers["x-razorpay-event-id"] ||
      crypto.createHash("sha256").update(req.body).digest("hex");

    let paymentId = null;

    if (event.payload?.payment?.entity?.id) {
      paymentId = event.payload.payment.entity.id;
    }

    const result = await pool.query(
      `INSERT INTO payment_webhook_events
       (event_id, event_type, payment_id)
       VALUES ($1, $2, $3)
       ON CONFLICT (event_id) DO NOTHING
       RETURNING id`,
      [eventKey, event.event || "unknown", paymentId]
    );

    if (result.rowCount === 0) {
      return res.status(200).json({
        message: "Duplicate webhook ignored"
      });
    }

    console.log("Payment webhook saved:", paymentId);

    return res.status(200).json({
      message: "Payment webhook received and saved",
      paymentId
    });

  } catch (error) {
    console.error("Webhook error:", error.message);

    return res.status(400).json({
      message: "Invalid webhook payload"
    });
  }
};

// Verify Payment Webhook Signature
const verifyWebhookSignature = (req, res, next) => {
  const signature = req.headers["x-razorpay-signature"];

  if (!signature) {
    return res.status(401).json({
      message: "Payment signature is missing"
    });
  }

  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;

  if (!secret) {
    return res.status(500).json({
      message: "Webhook secret is not configured"
    });
  }

  if (!/^[a-f0-9]{64}$/i.test(signature)) {
    return res.status(401).json({
      message: "Invalid payment signature format"
    });
  }

  const expectedSignature = crypto
    .createHmac("sha256", secret)
    .update(req.body)
    .digest("hex");

  const signatureBuffer = Buffer.from(signature, "hex");
  const expectedBuffer = Buffer.from(expectedSignature, "hex");

  if (!crypto.timingSafeEqual(signatureBuffer, expectedBuffer)) {
    return res.status(401).json({
      message: "Invalid payment signature"
    });
  }

  next();
};

module.exports = {
  verifyWebhookSignature,
  handlePaymentWebhook
};