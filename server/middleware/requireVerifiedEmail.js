
const requireVerifiedEmail = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      message: "Please log in to continue."
    });
  }

  if (req.user.emailVerified !== true) {
    return res.status(403).json({
      message: "Please verify your email before listing products or making purchases.",
      code: "EMAIL_VERIFICATION_REQUIRED"
    });
  }

  next();
};

module.exports = requireVerifiedEmail;
