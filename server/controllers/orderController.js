
const crypto = require("crypto");
const mongoose = require("mongoose");

const razorpay = require("../config/razorpay");
const User = require("../models/User");
const Product = require("../models/Product");
const Order = require("../models/Order");

// Create a Razorpay order from the buyer's cart
const createRazorpayOrder = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: "cart.product",
      select: "title price stock images seller status"
    });

    if (!user || !user.cart || user.cart.length === 0) {
      return res.status(400).json({
        message: "Your cart is empty."
      });
    }

    const orderItems = [];
    let totalAmount = 0;

    for (const cartItem of user.cart) {
      const product = cartItem.product;
      const quantity = cartItem.quantity;

      if (!product) {
        return res.status(400).json({
          message: "A product in your cart is no longer available."
        });
      }

      if (product.status !== "Available" || product.stock < quantity) {
        return res.status(400).json({
          message: `${product.title} does not have enough stock.`
        });
      }

      if (product.seller.toString() === user._id.toString()) {
        return res.status(400).json({
          message: "You cannot purchase your own product."
        });
      }

      if (!Number.isInteger(quantity) || quantity < 1) {
        return res.status(400).json({
          message: "Invalid product quantity."
        });
      }

      const unitPrice = Number(product.price);
      const lineTotal = unitPrice * quantity;

      totalAmount += lineTotal;

      orderItems.push({
        product: product._id,
        seller: product.seller,
        title: product.title,
        price: unitPrice,
        quantity,
        image: product.images?.[0]?.url || ""
      });
    }

    totalAmount = Number(totalAmount.toFixed(2));

    const amountInPaise = Math.round(totalAmount * 100);

    if (amountInPaise < 100) {
      return res.status(400).json({
        message: "The minimum payment amount is ₹1."
      });
    }

    // Create Razorpay payment order
    const razorpayOrder = await razorpay.orders.create({
      amount: amountInPaise,
      currency: "INR",
      receipt: `cm_${Date.now()}`,
      notes: {
        buyerId: user._id.toString()
      }
    });

    // Save pending order in MongoDB
    const order = await Order.create({
      buyer: user._id,
      items: orderItems,
      totalAmount,
      fulfillmentMethod: "campus_pickup",
      paymentStatus: "pending",
      orderStatus: "pending",
      razorpayOrderId: razorpayOrder.id
    });

    return res.status(201).json({
      message: "Payment order created successfully.",
      orderId: order._id,
      razorpayOrderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      keyId: process.env.RAZORPAY_KEY_ID
    });

  } catch (error) {
    console.error("Create Razorpay Order Error:", error);

    return res.status(500).json({
      message: "Unable to create payment order."
    });
  }
};


// Verify Razorpay payment and confirm the order
const verifyRazorpayPayment = async (req, res) => {
  const {
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature
  } = req.body;

  try {
    if (
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature
    ) {
      return res.status(400).json({
        message: "Payment verification details are incomplete."
      });
    }

    const order = await Order.findOne({
      razorpayOrderId: razorpay_order_id,
      buyer: req.user._id
    });

    if (!order) {
      return res.status(404).json({
        message: "Order not found."
      });
    }

    // Handle an already confirmed payment
    if (order.paymentStatus === "paid") {
      if (order.razorpayPaymentId === razorpay_payment_id) {
        return res.status(200).json({
          message: "Payment already verified.",
          orderId: order._id
        });
      }

      return res.status(409).json({
        message: "This order has already been paid."
      });
    }

    if (order.paymentStatus !== "pending") {
      return res.status(400).json({
        message: "This order cannot be paid."
      });
    }

    // Verify Razorpay HMAC signature
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const signatureBuffer = Buffer.from(razorpay_signature);
    const expectedBuffer = Buffer.from(expectedSignature);

    if (
      signatureBuffer.length !== expectedBuffer.length ||
      !crypto.timingSafeEqual(signatureBuffer, expectedBuffer)
    ) {
      return res.status(400).json({
        message: "Invalid payment signature."
      });
    }

    // Fetch payment directly from Razorpay
    let payment = await razorpay.payments.fetch(razorpay_payment_id);

    if (
      payment.order_id !== razorpay_order_id ||
      payment.amount !== Math.round(order.totalAmount * 100) ||
      payment.currency !== "INR"
    ) {
      return res.status(400).json({
        message: "Payment details do not match the order."
      });
    }

    // Capture authorized payment if required
    if (payment.status === "authorized") {
      payment = await razorpay.payments.capture(
        razorpay_payment_id,
        payment.amount,
        payment.currency
      );
    }

    if (payment.status !== "captured") {
      return res.status(400).json({
        message: "Payment has not been successfully captured."
      });
    }

    // Update stock, order and cart in one MongoDB transaction
    const session = await mongoose.startSession();

    try {
      await session.withTransaction(async () => {
        const currentOrder = await Order.findOne({
          _id: order._id,
          buyer: req.user._id
        }).session(session);

        if (!currentOrder) {
          throw new Error("ORDER_NOT_FOUND");
        }

        if (currentOrder.paymentStatus === "paid") {
          if (currentOrder.razorpayPaymentId !== razorpay_payment_id) {
            throw new Error("ORDER_ALREADY_PAID");
          }

          return;
        }

        if (currentOrder.paymentStatus !== "pending") {
          throw new Error("ORDER_NOT_PENDING");
        }

        // Check and decrement stock for every ordered product
        for (const item of currentOrder.items) {
          

          const updatedProduct = await Product.findOneAndUpdate(
            {
              _id: item.product,
              status: "Available",
              stock: { $gte: item.quantity }
            },
            {
              $inc: { stock: -item.quantity }
            },
            {
              new: true,
              session
            }
          );

          if (!updatedProduct) {
            throw new Error("INSUFFICIENT_STOCK");
          }

          if (updatedProduct.stock === 0) {
            updatedProduct.status = "Sold";
            await updatedProduct.save({ session });
          }
        }

        // Confirm the order
        currentOrder.paymentStatus = "paid";
        currentOrder.orderStatus = "confirmed";
        currentOrder.razorpayPaymentId = razorpay_payment_id;
        currentOrder.razorpaySignature = razorpay_signature;

        await currentOrder.save({ session });

        // Clear buyer's cart
        await User.updateOne(
          { _id: req.user._id },
          { $set: { cart: [] } },
          { session }
        );
      });

    } finally {
      await session.endSession();
    }

    return res.status(200).json({
      message: "Payment verified and order confirmed successfully.",
      orderId: order._id
    });

  } catch (error) {
    console.error("Payment Verification Error:", error);

    if (
      error.message === "INSUFFICIENT_STOCK" ||
      error.message === "ORDER_ALREADY_PAID" ||
      error.message === "ORDER_NOT_PENDING"
    ) {
      return res.status(409).json({
        message:
          error.message === "INSUFFICIENT_STOCK"
            ? "Some products no longer have sufficient stock. Contact support for a refund."
            : "This order can no longer be processed."
      });
    }

    if (error.message === "ORDER_NOT_FOUND") {
      return res.status(404).json({
        message: "Order not found."
      });
    }

    return res.status(500).json({
      message: "Payment verification failed. Please contact support if money was deducted."
    });
  }
};

// Get the logged-in user's purchase history
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      buyer: req.user._id
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      count: orders.length,
      orders
    });

  } catch (error) {
    console.error("Get My Orders Error:", error);

    return res.status(500).json({
      message: "Unable to fetch your orders."
    });
  }
};

// Generate a PDF invoice for a successfully paid order
const downloadInvoice = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid order ID."
      });
    }

    const order = await Order.findOne({
      _id: id,
      buyer: req.user._id
    })
      .populate("buyer", "name email")
      .populate("items.seller", "name email");

    if (!order) {
      return res.status(404).json({
        message: "Order not found."
      });
    }

    if (order.paymentStatus !== "paid" || !order.razorpayPaymentId) {
      return res.status(403).json({
        message: "An invoice is available only for successfully paid orders."
      });
    }

    const PDFDocument = require("pdfkit");

    const invoiceNumber = `CM-${order._id
      .toString()
      .slice(-8)
      .toUpperCase()}`;

    const formatPrice = (price) =>
      `Rs. ${Number(price).toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      })}`;

    const doc = new PDFDocument({
      size: "A4",
      margin: 50
    });

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${invoiceNumber}.pdf"`
    );

    doc.pipe(res);

    // Header
    doc
      .fontSize(22)
      .font("Helvetica-Bold")
      .text("CAMPUS MARKETPLACE");

    doc
      .fontSize(10)
      .font("Helvetica")
      .fillColor("#666666")
      .text("Official Payment Invoice");

    doc.moveDown(2);

    // Invoice details
    doc.fillColor("#111111");

    doc
      .fontSize(16)
      .font("Helvetica-Bold")
      .text("INVOICE");

    doc.moveDown(0.5);

    doc
      .fontSize(10)
      .font("Helvetica")
      .text(`Invoice Number: ${invoiceNumber}`)
      .text(`Order ID: ${order._id}`)
      .text(
        `Invoice Date: ${new Date(order.createdAt).toLocaleDateString("en-IN")}`
      )
      .text("Payment Status: PAID");

    doc.moveDown(1.5);

    // Buyer details
    doc
      .fontSize(12)
      .font("Helvetica-Bold")
      .text("Billed To");

    doc
      .fontSize(10)
      .font("Helvetica")
      .text(order.buyer?.name || "Campus Marketplace Buyer")
      .text(order.buyer?.email || "Not available");

    doc.moveDown(1.5);

    // Items heading
    doc
      .fontSize(12)
      .font("Helvetica-Bold")
      .text("Order Details");

    doc.moveDown(0.5);

    const tableTop = doc.y;

    doc
      .fontSize(9)
      .font("Helvetica-Bold")
      .text("Product", 50, tableTop, { width: 180 })
      .text("Quantity", 245, tableTop, { width: 55 })
      .text("Unit Price", 315, tableTop, { width: 90 })
      .text("Total", 420, tableTop, { width: 120, align: "right" });

    doc.moveTo(50, tableTop + 18)
      .lineTo(545, tableTop + 18)
      .strokeColor("#cccccc")
      .stroke();

    let currentY = tableTop + 28;

    order.items.forEach((item) => {
      if (currentY > 700) {
        doc.addPage();
        currentY = 50;
      }

      const lineTotal = Number(item.price) * Number(item.quantity);

      doc
        .fontSize(9)
        .font("Helvetica")
        .fillColor("#111111")
        .text(item.title || "Product", 50, currentY, {
          width: 180
        })
        .text(String(item.quantity), 245, currentY, {
          width: 55
        })
        .text(formatPrice(item.price), 315, currentY, {
          width: 90
        })
        .text(formatPrice(lineTotal), 420, currentY, {
          width: 120,
          align: "right"
        });

      currentY = doc.y + 14;

      doc.moveTo(50, currentY - 5)
        .lineTo(545, currentY - 5)
        .strokeColor("#eeeeee")
        .stroke();

      currentY += 5;
    });

    // Total
    currentY += 15;

    if (currentY > 720) {
      doc.addPage();
      currentY = 50;
    }

    doc
      .fontSize(12)
      .font("Helvetica-Bold")
      .text(
        `Total Paid: ${formatPrice(order.totalAmount)}`,
        300,
        currentY,
        {
          width: 245,
          align: "right"
        }
      );

    doc.moveDown(2);

    // Payment details
    doc
      .fontSize(10)
      .font("Helvetica-Bold")
      .text("Payment Information");

    doc
      .font("Helvetica")
      .text("Payment Method: Razorpay")
      .text(`Payment ID: ${order.razorpayPaymentId}`)
      .text("Fulfillment: Campus Pickup");

    doc.moveDown(2);

    doc
      .fontSize(9)
      .fillColor("#666666")
      .text(
        "Thank you for shopping with Campus Marketplace.",
        { align: "center" }
      );

    doc.end();
  } catch (error) {
    console.error("Invoice Generation Error:", error);

    if (!res.headersSent) {
      return res.status(500).json({
        message: "Unable to generate invoice."
      });
    }

    res.end();
  }
};

module.exports = {
  createRazorpayOrder,
  verifyRazorpayPayment,
  getMyOrders,
  downloadInvoice
};