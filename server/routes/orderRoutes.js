const express = require("express");
const { protect } = require("../middleware/authMiddleware");

const {
  createRazorpayOrder,
  verifyRazorpayPayment,
  getMyOrders,
  downloadInvoice
} = require("../controllers/orderController");

const router = express.Router();

// All order routes require authentication
router.use(protect);

// Get logged-in user's purchase history
router.get("/my-orders", getMyOrders);

// Create Razorpay payment order
router.post("/create-payment", createRazorpayOrder);

// Verify payment and confirm order
router.post("/verify-payment", verifyRazorpayPayment);

// Download invoice for a paid order
router.get("/:id/invoice", downloadInvoice);

module.exports = router;