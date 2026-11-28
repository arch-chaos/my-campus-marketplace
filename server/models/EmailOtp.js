
const mongoose = require("mongoose");

const emailOtpSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    purpose: {
      type: String,
      required: true,
      enum: [
        "signup",
        "email-verification",
        "password-change",
        "email-change-current",
        "email-change-new",
        "phone-change",
        "phone-change-current",
        "phone-change-new"
      ]
    },

    otpHash: {
      type: String,
      required: true,
      select: false
    },

    targetEmail: {
      type: String,
      trim: true,
      lowercase: true,
      default: ""
    },

    targetPhone: {
      type: String,
      trim: true,
      default: ""
    },

    expiresAt: {
      type: Date,
      required: true
    },

    attempts: {
      type: Number,
      default: 0,
      min: 0
    },

    consumedAt: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

emailOtpSchema.index(
  { expiresAt: 1 },
  { expireAfterSeconds: 0 }
);

module.exports = mongoose.model("EmailOtp", emailOtpSchema);
