
const User = require("../models/User");
const EmailOtp = require("../models/EmailOtp");
const bcrypt = require("bcryptjs");
const generateToken = require("../utils/generateToken");
const sendOtpEmail = require("../utils/sendOtpEmail");

const {
  generateOtp,
  hashOtp,
  OTP_EXPIRY_MINUTES
} = require("../utils/otpUtils");

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: "/"
};

const signup = async (req, res) => {
  try {
    const { name, email, password, phoneNumber } = req.body;

    if (!name || !email || !password || !phoneNumber) {
      return res.status(400).json({
        message: "Please fill in all fields, including phone number."
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must be at least 8 characters."
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const normalizedPhone = String(phoneNumber).trim();

    if (!/^\+?[0-9\s()-]{7,20}$/.test(normalizedPhone)) {
      return res.status(400).json({
        message: "Please enter a valid phone number."
      });
    }

    const existingUser = await User.findOne({
      email: normalizedEmail
    });

    if (existingUser) {
      return res.status(409).json({
        message: "An account with this email already exists."
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      phoneNumber: normalizedPhone,
      emailVerified: false
    });

    const token = generateToken(user._id);

    res.cookie("token", token, cookieOptions);

    let verificationEmailSent = false;

    try {
      const otp = generateOtp();
      const otpHash = await hashOtp(otp);

      const otpRecord = await EmailOtp.create({
        user: user._id,
        purpose: "signup",
        otpHash,
        targetEmail: normalizedEmail,
        expiresAt: new Date(
          Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000
        )
      });

      try {
        await sendOtpEmail(
          normalizedEmail,
          otp,
          "verify your email address"
        );

        verificationEmailSent = true;
      } catch (emailError) {
        await EmailOtp.findByIdAndDelete(otpRecord._id);
        throw emailError;
      }
    } catch (emailError) {
      console.error(
        "Signup verification email failed:",
        emailError.message
      );
    }

    return res.status(201).json({
      message: verificationEmailSent
        ? "Account created. Please verify your email or continue without verification."
        : "Account created, but the verification email could not be sent. You can continue and try verification later.",
      verificationEmailSent,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phoneNumber: user.phoneNumber,
        role: user.role,
        emailVerified: user.emailVerified,
        profilePicture: user.profilePicture
      }
    });
  } catch (error) {
    console.error("Signup Error:", error.message);

    return res.status(500).json({
      message: "Server error during signup."
    });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Please enter email and password."
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase()
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password."
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid email or password."
      });
    }

    const token = generateToken(user._id);

    res.cookie("token", token, cookieOptions);

    return res.status(200).json({
      message: "Login successful.",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phoneNumber: user.phoneNumber || "",
        role: user.role,
        emailVerified: user.emailVerified,
        profilePicture: user.profilePicture
      }
    });
  } catch (error) {
    console.error("Login Error:", error.message);

    return res.status(500).json({
      message: "Server error during login."
    });
  }
};

const logout = (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    path: "/"
  });

  return res.status(200).json({
    message: "Logged out successfully."
  });
};

const getMe = (req, res) => {
  return res.status(200).json({
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      phoneNumber: req.user.phoneNumber || "",
      role: req.user.role,
      emailVerified: req.user.emailVerified,
      profilePicture: req.user.profilePicture
    }
  });
};

module.exports = {
  signup,
  login,
  logout,
  getMe
};
