
const mongoose = require("mongoose");
const User = require("../models/User");
const Product = require("../models/Product");

const populateCart = async (user) => {
  await user.populate({
    path: "cart.product",
    select: "title price stock images condition status seller",
    populate: {
      path: "seller",
      select: "name"
    }
  });

  return user.cart;
};

// GET /api/cart
const getCart = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    const cart = await populateCart(user);
    let cartChanged = false;

    const validItems = [];

    for (const item of cart) {
      const product = item.product;

      if (!product || product.status !== "Available" || product.stock < 1) {
        cartChanged = true;
        continue;
      }

      if (item.quantity > product.stock) {
        item.quantity = product.stock;
        cartChanged = true;
      }

      validItems.push(item);
    }

    if (cartChanged) {
      user.cart = validItems;
      await user.save();
      await populateCart(user);
    }

    return res.status(200).json({
      cart: user.cart
    });
  } catch (error) {
    console.error("Get cart error:", error);
    return res.status(500).json({
      message: "Unable to retrieve your cart."
    });
  }
};

// POST /api/cart
const addToCart = async (req, res) => {
  try {
    const { productId } = req.body;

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
        message: "You cannot add your own product to the cart."
      });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        message: "User not found."
      });
    }

    const existingItem = user.cart.find(
      (item) => item.product.toString() === productId
    );

    if (existingItem) {
      return res.status(200).json({
        message: "This product is already in your cart. You can change its quantity there.",
        cart: await populateCart(user)
      });
    }

    user.cart.push({
      product: productId,
      quantity: 1
    });

    await user.save();

    return res.status(200).json({
      message: "Product added to cart.",
      cart: await populateCart(user)
    });
  } catch (error) {
    console.error("Add to cart error:", error);
    return res.status(500).json({
      message: "Unable to add product to cart."
    });
  }
};

// PATCH /api/cart/:productId
const updateCartItem = async (req, res) => {
  try {
    const { productId } = req.params;
    const { quantity } = req.body;

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({
        message: "Invalid product ID."
      });
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({
        message: "Quantity must be a whole number of at least 1."
      });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        message: "User not found."
      });
    }

    const cartItem = user.cart.find(
      (item) => item.product.toString() === productId
    );

    if (!cartItem) {
      return res.status(404).json({
        message: "Product not found in cart."
      });
    }

    const product = await Product.findById(productId);

    if (
      !product ||
      product.status !== "Available" ||
      product.stock < 1
    ) {
      user.cart = user.cart.filter(
        (item) => item.product.toString() !== productId
      );

      await user.save();

      return res.status(404).json({
        message: "Product is unavailable and has been removed from your cart."
      });
    }

    if (quantity > product.stock) {
      return res.status(400).json({
        message: `Only ${product.stock} units are currently available.`
      });
    }

    cartItem.quantity = quantity;

    await user.save();

    return res.status(200).json({
      message: "Cart updated successfully.",
      cart: await populateCart(user)
    });
  } catch (error) {
    console.error("Update cart error:", error);
    return res.status(500).json({
      message: "Unable to update cart."
    });
  }
};

// DELETE /api/cart/:productId
const removeFromCart = async (req, res) => {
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

    user.cart = user.cart.filter(
      (item) => item.product.toString() !== productId
    );

    await user.save();

    return res.status(200).json({
      message: "Product removed from cart.",
      cart: await populateCart(user)
    });
  } catch (error) {
    console.error("Remove from cart error:", error);
    return res.status(500).json({
      message: "Unable to remove product from cart."
    });
  }
};

// DELETE /api/cart
const clearCart = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        message: "User not found."
      });
    }

    user.cart = [];

    await user.save();

    return res.status(200).json({
      message: "Cart cleared.",
      cart: []
    });
  } catch (error) {
    console.error("Clear cart error:", error);
    return res.status(500).json({
      message: "Unable to clear cart."
    });
  }
};

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart
};
