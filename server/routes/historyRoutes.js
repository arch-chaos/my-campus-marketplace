const express = require("express");
const { protect } = require("../middleware/authMiddleware");

const {
  getMyOrders,
  downloadInvoice
} = require("../controllers/orderController");

const router = express.Router();

router.use(protect);

// Get the logged-in buyer's purchase history
router.get("/", getMyOrders);

// Download invoice for a paid order
router.get("/:id/invoice", downloadInvoice);

module.exports = router;