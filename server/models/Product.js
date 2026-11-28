
const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000
    },
    price: {
      type: Number,
      required: true,
      min: 1
    },


stock: {
  type: Number,
  required: true,
  default: 1,
  min: 0,
  validate: {
    validator: Number.isInteger,
    message: "Stock must be a whole number."
  }
},


    category: {
      type: String,
      required: true,
      enum: [
        "Books",
        "Electronics",
        "Furniture",
        "Clothing",
        "Accessories",
        "Sports",
        "Other"
      ]
    },
    condition: {
      type: String,
      required: true,
      enum: ["New", "Like New", "Good", "Fair"]
    },
    images: [
      {
        url: {
          type: String,
          required: true
        },
        publicId: {
          type: String,
          required: true
        }
      }
    ],
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    status: {
      type: String,
      enum: ["Available", "Sold", "Inactive"],
      default: "Available"
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Product", productSchema);
