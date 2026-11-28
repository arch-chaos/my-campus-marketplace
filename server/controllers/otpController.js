
const User = require("../models/User");
const EmailOtp = require("../models/EmailOtp");
const generateToken = require("../utils/generateToken");
const sendOtpEmail = require("../utils/sendOtpEmail");

const {
  generateOtp,
  hashOtp,
  verifyOtp,
  OTP_EXPIRY_MINUTES,
  OTP_RESEND_COOLDOWN_SECONDS,
  OTP_MAX_ATTEMPTS
} = require("../utils/otpUtils");

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: "/"
};

// Verify the signup OTP.
const verifySignupOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp || !/^\d{6}$/.test(String(otp))) {
      return res.status(400).json({
        message: "Please enter a valid six-digit OTP."
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({ email: normalizedEmail });

    if (!user || user.emailVerified) {
      return res.status(400).json({
        message: "Invalid or expired verification request."
      });
    }

    const otpRecord = await EmailOtp.findOne({
      user: user._id,
      purpose: "signup",
      consumedAt: null,
      expiresAt: { $gt: new Date() }
    })
      .sort({ createdAt: -1 })
      .select("+otpHash");

    if (!otpRecord || otpRecord.attempts >= OTP_MAX_ATTEMPTS) {
      return res.status(400).json({
        message: "OTP is invalid or expired. Please request a new one."
      });
    }

    const isMatch = await verifyOtp(String(otp), otpRecord.otpHash);

    if (!isMatch) {
      otpRecord.attempts += 1;

      if (otpRecord.attempts >= OTP_MAX_ATTEMPTS) {
        otpRecord.consumedAt = new Date();
      }

      await otpRecord.save();

      return res.status(400).json({
        message: "Incorrect OTP. Please try again."
      });
    }

    user.emailVerified = true;
    await user.save();

    otpRecord.consumedAt = new Date();
    await otpRecord.save();

    const token = generateToken(user._id);
    res.cookie("token", token, cookieOptions);

    return res.status(200).json({
      message: "Email verified successfully. Your account is ready.",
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
    console.error("Signup OTP Verification Error:", error.message);

    return res.status(500).json({
      message: "Server error while verifying your email."
    });
  }
};

// Resend the signup OTP.
const resendSignupOtp = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email || typeof email !== "string") {
      return res.status(400).json({
        message: "Please enter a valid email address."
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({ email: normalizedEmail });

    if (!user || user.emailVerified) {
      return res.status(200).json({
        message: "If verification is pending, a new OTP will be sent."
      });
    }

    const latestOtp = await EmailOtp.findOne({
      user: user._id,
      purpose: "signup"
    }).sort({ createdAt: -1 });

    if (latestOtp) {
      const secondsSinceLastOtp =
        (Date.now() - latestOtp.createdAt.getTime()) / 1000;

      if (secondsSinceLastOtp < OTP_RESEND_COOLDOWN_SECONDS) {
        return res.status(429).json({
          message: "Please wait before requesting another OTP."
        });
      }
    }

    const otp = generateOtp();
    const otpHash = await hashOtp(otp);

    await EmailOtp.updateMany(
      {
        user: user._id,
        purpose: "signup",
        consumedAt: null
      },
      {
        $set: { consumedAt: new Date() }
      }
    );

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
      await sendOtpEmail(normalizedEmail, otp, "verify your email address");
    } catch (emailError) {
      await EmailOtp.findByIdAndDelete(otpRecord._id);
      throw emailError;
    }

    return res.status(200).json({
      message: "A new verification code has been sent."
    });
  } catch (error) {
    console.error("Resend Signup OTP Error:", error.message);

    return res.status(500).json({
      message: "Unable to send a verification code. Please try again later."
    });
  }
};

// Send an OTP for email verification from Account Details.
const sendAccountVerificationOtp = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    if (user.emailVerified) {
      return res.status(400).json({
        message: "Your email is already verified."
      });
    }

    const latestOtp = await EmailOtp.findOne({
      user: user._id,
      purpose: "email-verification"
    }).sort({ createdAt: -1 });

    if (latestOtp) {
      const secondsSinceLastOtp =
        (Date.now() - latestOtp.createdAt.getTime()) / 1000;

      if (secondsSinceLastOtp < OTP_RESEND_COOLDOWN_SECONDS) {
        return res.status(429).json({
          message: "Please wait before requesting another OTP."
        });
      }
    }

    const otp = generateOtp();
    const otpHash = await hashOtp(otp);

    await EmailOtp.updateMany(
      {
        user: user._id,
        purpose: "email-verification",
        consumedAt: null
      },
      { $set: { consumedAt: new Date() } }
    );

    const otpRecord = await EmailOtp.create({
      user: user._id,
      purpose: "email-verification",
      otpHash,
      targetEmail: user.email,
      expiresAt: new Date(
        Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000
      )
    });

    try {
      await sendOtpEmail(user.email, otp, "verify your account email");
    } catch (emailError) {
      await EmailOtp.findByIdAndDelete(otpRecord._id);
      throw emailError;
    }

    return res.status(200).json({
      message: "A verification code has been sent to your registered email."
    });
  } catch (error) {
    console.error("Account Verification OTP Error:", error.message);

    return res.status(500).json({
      message: "Unable to send a verification code. Please try again later."
    });
  }
};

// Verify the logged-in user's email from Account Details.
const verifyAccountEmailOtp = async (req, res) => {
  try {
    const { otp } = req.body;

    if (!otp || !/^\d{6}$/.test(String(otp))) {
      return res.status(400).json({
        message: "Please enter a valid six-digit OTP."
      });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    if (user.emailVerified) {
      return res.status(400).json({
        message: "Your email is already verified."
      });
    }

    const otpRecord = await EmailOtp.findOne({
      user: user._id,
      purpose: "email-verification",
      targetEmail: user.email,
      consumedAt: null,
      expiresAt: { $gt: new Date() }
    })
      .sort({ createdAt: -1 })
      .select("+otpHash");

    if (!otpRecord || otpRecord.attempts >= OTP_MAX_ATTEMPTS) {
      return res.status(400).json({
        message: "OTP is invalid or expired. Please request a new one."
      });
    }

    const isMatch = await verifyOtp(String(otp), otpRecord.otpHash);

    if (!isMatch) {
      otpRecord.attempts += 1;

      if (otpRecord.attempts >= OTP_MAX_ATTEMPTS) {
        otpRecord.consumedAt = new Date();
      }

      await otpRecord.save();

      return res.status(400).json({
        message: "Incorrect OTP. Please try again."
      });
    }

    user.emailVerified = true;
    await user.save();

    otpRecord.consumedAt = new Date();
    await otpRecord.save();

    return res.status(200).json({
      message: "Email verified successfully.",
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
    console.error("Account Email Verification Error:", error.message);

    return res.status(500).json({
      message: "Server error while verifying your email."
    });
  }
};

const normalizePhoneNumber = (phone) => {
  if (typeof phone !== "string") return null;

  const cleaned = phone.replace(/[\s-]/g, "");

  // Accept Indian 10-digit numbers or +91 numbers.
  if (/^[6-9]\d{9}$/.test(cleaned)) {
    return `+91${cleaned}`;
  }

  if (/^\+91[6-9]\d{9}$/.test(cleaned)) {
    return cleaned;
  }

  return null;
};

// Send an email OTP to authorize adding or changing a phone number.
const sendPhoneChangeOtp = async (req, res) => {
  try {
    const { phoneNumber } = req.body;
    const normalizedPhone = normalizePhoneNumber(phoneNumber);

    if (!normalizedPhone) {
      return res.status(400).json({
        message: "Please enter a valid 10-digit Indian mobile number."
      });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        message: "User not found."
      });
    }

    if (!user.emailVerified) {
      return res.status(403).json({
        message: "Please verify your email before changing your phone number."
      });
    }

    if (user.phoneNumber === normalizedPhone && user.phoneVerified) {
      return res.status(400).json({
        message: "This phone number is already verified."
      });
    }

    const existingUser = await User.findOne({
      phoneNumber: normalizedPhone,
      _id: { $ne: user._id }
    });

    if (existingUser) {
      return res.status(409).json({
        message: "This phone number is already associated with another account."
      });
    }

    const latestOtp = await EmailOtp.findOne({
      user: user._id,
      purpose: "phone-change-new"
    }).sort({ createdAt: -1 });

    if (latestOtp) {
      const secondsSinceLastOtp =
        (Date.now() - latestOtp.createdAt.getTime()) / 1000;

      if (secondsSinceLastOtp < OTP_RESEND_COOLDOWN_SECONDS) {
        return res.status(429).json({
          message: "Please wait before requesting another OTP."
        });
      }
    }

    const otp = generateOtp();
    const otpHash = await hashOtp(otp);

    await EmailOtp.updateMany(
      {
        user: user._id,
        purpose: "phone-change-new",
        consumedAt: null
      },
      {
        $set: { consumedAt: new Date() }
      }
    );

    const otpRecord = await EmailOtp.create({
      user: user._id,
      purpose: "phone-change-new",
      otpHash,
      targetEmail: user.email,
      targetPhone: normalizedPhone,
      expiresAt: new Date(
        Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000
      )
    });

    try {
      await sendOtpEmail(
        user.email,
        otp,
        "verify your new phone number"
      );
    } catch (emailError) {
      await EmailOtp.findByIdAndDelete(otpRecord._id);
      throw emailError;
    }

    return res.status(200).json({
      message: "A verification code has been sent to your registered email."
    });
  } catch (error) {
    console.error("Send Phone Change OTP Error:", error.message);

    return res.status(500).json({
      message: "Unable to send the verification code. Please try again later."
    });
  }
};

// Verify the email OTP and save the new phone number.
const verifyPhoneChangeOtp = async (req, res) => {
  try {
    const { phoneNumber, otp } = req.body;
    const normalizedPhone = normalizePhoneNumber(phoneNumber);

    if (!normalizedPhone || !otp || !/^\d{6}$/.test(String(otp))) {
      return res.status(400).json({
        message: "Please enter a valid phone number and six-digit OTP."
      });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        message: "User not found."
      });
    }

    if (!user.emailVerified) {
      return res.status(403).json({
        message: "Please verify your email first."
      });
    }

    const otpRecord = await EmailOtp.findOne({
      user: user._id,
      purpose: "phone-change-new",
      targetEmail: user.email,
      targetPhone: normalizedPhone,
      consumedAt: null,
      expiresAt: { $gt: new Date() }
    })
      .sort({ createdAt: -1 })
      .select("+otpHash");

    if (!otpRecord || otpRecord.attempts >= OTP_MAX_ATTEMPTS) {
      return res.status(400).json({
        message: "OTP is invalid or expired. Please request a new one."
      });
    }

    const isMatch = await verifyOtp(String(otp), otpRecord.otpHash);

    if (!isMatch) {
      otpRecord.attempts += 1;

      if (otpRecord.attempts >= OTP_MAX_ATTEMPTS) {
        otpRecord.consumedAt = new Date();
      }

      await otpRecord.save();

      return res.status(400).json({
        message: "Incorrect OTP. Please try again."
      });
    }

    const existingUser = await User.findOne({
      phoneNumber: normalizedPhone,
      _id: { $ne: user._id }
    });

    if (existingUser) {
      otpRecord.consumedAt = new Date();
      await otpRecord.save();

      return res.status(409).json({
        message: "This phone number is already associated with another account."
      });
    }

    user.phoneNumber = normalizedPhone;
    user.phoneVerified = true;

    await user.save();

    otpRecord.consumedAt = new Date();
    await otpRecord.save();

    return res.status(200).json({
      message: "Phone number verified and updated successfully.",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phoneNumber: user.phoneNumber,
        phoneVerified: user.phoneVerified,
        emailVerified: user.emailVerified,
        profilePicture: user.profilePicture
      }
    });
  } catch (error) {
    console.error("Verify Phone Change OTP Error:", error.message);

    return res.status(500).json({
      message: "Unable to verify your phone number. Please try again."
    });
  }
};


module.exports = {
  verifySignupOtp,
  resendSignupOtp,
  sendAccountVerificationOtp,
  verifyAccountEmailOtp,
  sendPhoneChangeOtp,
  verifyPhoneChangeOtp
};
