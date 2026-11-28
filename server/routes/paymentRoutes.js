
const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const requireVerifiedEmail = require("../middleware/requireVerifiedEmail");

const {
  createRazorpayOrder,
  verifyRazorpayPayment
} = require("../controllers/orderController");

const router = express.Router();

router.use(protect);
router.use(requireVerifiedEmail);

router.post("/create-payment", createRazorpayOrder);
router.post("/verify-payment", verifyRazorpayPayment);

module.exports = router;
