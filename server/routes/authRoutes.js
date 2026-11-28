
const express = require("express");
const rateLimit = require("express-rate-limit");

const {
  signup,
  login,
  logout,
  getMe
} = require("../controllers/authController");

const {
  verifySignupOtp,
  resendSignupOtp,
  sendAccountVerificationOtp,
  verifyAccountEmailOtp,
  sendPhoneChangeOtp,
  verifyPhoneChangeOtp
} = require("../controllers/otpController");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    message: "Too many attempts. Please try again later."
  }
});

const otpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    message: "Too many OTP requests. Please try again later."
  }
});

router.post("/signup", authLimiter, signup);
router.post("/login", authLimiter, login);
router.post("/logout", logout);
router.get("/me", protect, getMe);

router.post("/verify-signup-otp", otpLimiter, verifySignupOtp);
router.post("/resend-signup-otp", otpLimiter, resendSignupOtp);

router.post(
  "/send-account-verification-otp",
  protect,
  otpLimiter,
  sendAccountVerificationOtp
);

router.post(
  "/verify-account-email-otp",
  protect,
  otpLimiter,
  verifyAccountEmailOtp
);

// Phone number verification using email OTP.
router.post(
  "/send-phone-change-otp",
  protect,
  otpLimiter,
  sendPhoneChangeOtp
);

router.post(
  "/verify-phone-change-otp",
  protect,
  otpLimiter,
  verifyPhoneChangeOtp
);

module.exports = router;
