
const express = require("express");

const {
  createProduct,
  getProducts,
  getProductById,
  getMyProducts,
  removeMyProduct,
  updateMyProduct
} = require("../controllers/productController");

const { protect } = require("../middleware/authMiddleware");
const requireVerifiedEmail = require("../middleware/requireVerifiedEmail");
const upload = require("../middleware/uploadMiddleware");

const router = express.Router();

// Public marketplace browsing
router.get("/", getProducts);

// User's listings - keep BEFORE /:id
router.get("/my-products", protect, getMyProducts);

router.put(
  "/my-products/:id",
  protect,
  requireVerifiedEmail,
  updateMyProduct
);

router.delete(
  "/my-products/:id",
  protect,
  removeMyProduct
);

// Public single product
router.get("/:id", getProductById);

// Create listing
router.post(
  "/",
  protect,
  requireVerifiedEmail,
  upload.array("images", 5),
  createProduct
);

module.exports = router;
