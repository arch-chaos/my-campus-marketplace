
const express = require("express");
const router = express.Router();

const {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart
} = require("../controllers/cartController");

const { protect } = require("../middleware/authMiddleware");
const requireVerifiedEmail = require("../middleware/requireVerifiedEmail");

// All cart routes require authentication.
router.use(protect);

// View and manage existing cart items.
router.get("/", getCart);
router.patch("/:productId", updateCartItem);
router.delete("/:productId", removeFromCart);
router.delete("/", clearCart);

// Adding products requires email verification.
router.post("/", requireVerifiedEmail, addToCart);

module.exports = router;
