const express = require("express");
const router = express.Router();

const {
  createRider,
  updateRiderLocation,
  getRiderStatus
} = require("../controllers/riderController");

/**
 * @swagger
 * /api/riders:
 *   post:
 *     summary: Register a new rider
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - rider_name
 *               - rider_phone
 *             properties:
 *               rider_name:
 *                 type: string
 *               rider_phone:
 *                 type: string
 *     responses:
 *       201:
 *         description: Rider registered
 *
 * /api/riders/{id}/location:
 *   patch:
 *     summary: Update rider GPS location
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
 *             properties:
 *               latitude:
 *                 type: number
 *               longitude:
 *                 type: number
 *     responses:
 *       200:
 *         description: Rider location updated
 *
 * /api/riders/status:
 *   get:
 *     summary: Get rider status
 *     responses:
 *       200:
 *         description: Rider status fetched
 */

// Register New Rider
router.post("/", createRider);

// Update Rider GPS Location
router.patch("/:id/location", updateRiderLocation);

// Get Rider Status
router.get("/status", getRiderStatus);

module.exports = router;