
const mongoose = require("mongoose");
const User = require("../models/User");
const Product = require("../models/Product");

// GET /api/wishlist
const getWishlist = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate({
        path: "wishlist",
        select: "title price stock images condition status seller",
        populate: {
          path: "seller",
          select: "name"
        }
      });

    if (!user) {
      return res.status(404).json({
        message: "User not found."
      });
    }

    // Remove unavailable or deleted products
    const availableProducts = user.wishlist.filter(
      (product) =>
        product &&
        product.status === "Available" &&
        product.stock > 0
    );

    if (availableProducts.length !== user.wishlist.length) {
      user.wishlist = availableProducts.map((product) => product._id);
      await user.save();
    }

    return res.status(200).json({
      wishlist: availableProducts
    });
  } catch (error) {
    console.error("Get wishlist error:", error);

    return res.status(500).json({
      message: "Unable to retrieve wishlist."
    });
  }
};

// POST /api/wishlist/:productId
const addToWishlist = async (req, res) => {
  try {
    const { productId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        message: "Invalid product ID."
      });
    }

    const product = await Product.findById(productId);

    if (
      !product ||
      product.status !== "Available" ||
      product.stock < 1
    ) {
      return res.status(404).json({
        message: "Product is unavailable."
      });
    }

    if (product.seller.toString() === req.user._id.toString()) {
      return res.status(400).json({
        message: "You cannot wishlist your own product."
      });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        message: "User not found."
      });
    }

    const alreadyExists = user.wishlist.some(
      (id) => id.toString() === productId
    );

    if (alreadyExists) {
      return res.status(200).json({
        message: "Product is already in your wishlist."
      });
    }

    user.wishlist.push(productId);
    await user.save();

    return res.status(200).json({
      message: "Product added to wishlist.",
      wishlist: user.wishlist
    });
  } catch (error) {
    console.error("Add wishlist error:", error);

    return res.status(500).json({
      message: "Unable to add product to wishlist."
    });
  }
};

// DELETE /api/wishlist/:productId
const removeFromWishlist = async (req, res) => {
  try {
    const { productId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        message: "Invalid product ID."
      });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        message: "User not found."
      });
    }

    user.wishlist = user.wishlist.filter(
      (id) => id.toString() !== productId
    );

    await user.save();

    return res.status(200).json({
      message: "Product removed from wishlist."
    });
  } catch (error) {
    console.error("Remove wishlist error:", error);

    return res.status(500).json({
      message: "Unable to remove product from wishlist."
    });
  }
};

module.exports = {
  getWishlist,
  addToWishlist,
  removeFromWishlist
};
