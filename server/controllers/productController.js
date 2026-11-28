
const mongoose = require("mongoose");
const Product = require("../models/Product");
const cloudinary = require("../config/cloudinary");
const Order = require("../models/Order");

const uploadToCloudinary = (fileBuffer) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "campus-marketplace/products",
        resource_type: "image"
      },
      (error, result) => {
        if (error) {
          reject(error);
        } else {
          resolve(result);
        }
      }
    );

    stream.end(fileBuffer);
  });
};

// Create product
const createProduct = async (req, res) => {
  const uploadedImages = [];

  try {
    const {
      title,
      description,
      price,
      stock,
      category,
      condition
    } = req.body;

    if (
      !title ||
      !description ||
      price === undefined ||
      !category ||
      !condition
    ) {
      return res.status(400).json({
        message: "Please provide all required product details."
      });
    }

    const numericPrice = Number(price);
    const numericStock =
      stock === undefined || stock === "" ? 1 : Number(stock);

    if (!Number.isFinite(numericPrice) || numericPrice < 1) {
      return res.status(400).json({
        message: "Please enter a valid price."
      });
    }

    if (!Number.isInteger(numericStock) || numericStock < 1) {
      return res.status(400).json({
        message: "Stock must be a whole number of at least 1."
      });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        message: "Please upload at least one product image."
      });
    }

    const productData = {
      title: title.trim(),
      description: description.trim(),
      price: numericPrice,
      stock: numericStock,
      category,
      condition,
      seller: req.user._id
    };

    for (const file of req.files) {
      const result = await uploadToCloudinary(file.buffer);

      uploadedImages.push({
        url: result.secure_url,
        publicId: result.public_id
      });
    }

    const product = await Product.create({
      ...productData,
      images: uploadedImages
    });

    return res.status(201).json({
      message: "Product listed successfully!",
      product
    });
  } catch (error) {
    await Promise.all(
      uploadedImages.map((image) =>
        cloudinary.uploader.destroy(image.publicId).catch(() => null)
      )
    );

    console.error("Create Product Error:", error.message);

    return res.status(500).json({
      message: "Unable to create product. Please try again."
    });
  }
};

// Get all available products
const getProducts = async (req, res) => {
  try {
    const products = await Product.find({ status: "Available" })
      .populate("seller", "name")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      count: products.length,
      products
    });
  } catch (error) {
    return res.status(500).json({
      message: "Unable to fetch products."
    });
  }
};

// Permanently remove a seller's own product
const removeMyProduct = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid product ID."
      });
    }

    const product = await Product.findOne({
      _id: id,
      seller: req.user._id
    });

    if (!product) {
      return res.status(404).json({
        message: "Product not found or you are not its owner."
      });
    }

    if (product.status !== "Available") {
  return res.status(409).json({
    message: "Only active listings can be permanently removed."
  });
}

    const hasPaidOrder = await Order.exists({
      "items.product": product._id,
      paymentStatus: "paid"
    });

    if (hasPaidOrder) {
      return res.status(409).json({
        message: "This product cannot be removed because it has already been purchased."
      });
    }

    await Product.deleteOne({ _id: product._id });

    return res.status(200).json({
      message: "Product permanently removed."
    });

  } catch (error) {
    console.error("Remove Product Error:", error);

    return res.status(500).json({
      message: "Unable to remove this product."
    });
  }
};


// Update a seller's own product
const updateMyProduct = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid product ID."
      });
    }

    const product = await Product.findOne({
      _id: id,
      seller: req.user._id
    });

    if (!product) {
      return res.status(404).json({
        message: "Product not found or you are not its owner."
      });
    }

    const {
      title,
      description,
      price,
      stock,
      category,
      condition
    } = req.body;

    if (
      title === undefined ||
      description === undefined ||
      price === undefined ||
      stock === undefined ||
      category === undefined ||
      condition === undefined
    ) {
      return res.status(400).json({
        message: "Please provide all product details."
      });
    }

    const numericPrice = Number(price);
    const numericStock = Number(stock);

    if (
      !title.trim() ||
      title.trim().length > 100 ||
      !description.trim() ||
      description.trim().length > 2000
    ) {
      return res.status(400).json({
        message: "Please enter valid product details."
      });
    }

    if (!Number.isFinite(numericPrice) || numericPrice < 1) {
      return res.status(400).json({
        message: "Please enter a valid price."
      });
    }

    if (
      !Number.isInteger(numericStock) ||
      numericStock < 0
    ) {
      return res.status(400).json({
        message: "Stock must be a whole number of at least 0."
      });
    }

    const validCategories = [
      "Books",
      "Electronics",
      "Furniture",
      "Clothing",
      "Accessories",
      "Sports",
      "Other"
    ];

    const validConditions = [
      "New",
      "Like New",
      "Good",
      "Fair"
    ];

    if (!validCategories.includes(category)) {
      return res.status(400).json({
        message: "Invalid product category."
      });
    }

    if (!validConditions.includes(condition)) {
      return res.status(400).json({
        message: "Invalid product condition."
      });
    }

    product.title = title.trim();
    product.description = description.trim();
    product.price = numericPrice;
    product.stock = numericStock;
    product.category = category;
    product.condition = condition;

    if (numericStock === 0) {
      product.status = "Sold";
    } else if (product.status === "Sold") {
      product.status = "Available";
    }

    await product.save();

    return res.status(200).json({
      message: "Product updated successfully.",
      product
    });

  } catch (error) {
    console.error("Update Product Error:", error);

    return res.status(500).json({
      message: "Unable to update this product."
    });
  }
};


// Get one product
const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id).populate(
      "seller",
      "name"
    );

    if (!product) {
      return res.status(404).json({
        message: "Product not found."
      });
    }

    return res.status(200).json({ product });
  } catch (error) {
    return res.status(400).json({
      message: "Invalid product ID."
    });
  }
};

// Get products listed by logged-in user
const getMyProducts = async (req, res) => {
  try {
    const products = await Product.find({ seller: req.user._id }).sort({
      createdAt: -1
    });

    return res.status(200).json({
      count: products.length,
      products
    });
  } catch (error) {
    return res.status(500).json({
      message: "Unable to fetch your products."
    });
  }
};

module.exports = {
  createProduct,
  getProducts,
  getProductById,
  getMyProducts,
  removeMyProduct,
  updateMyProduct
};