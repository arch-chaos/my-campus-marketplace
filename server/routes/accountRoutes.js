
const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const upload = require("../middleware/uploadMiddleware");

const {
  getAccountDetails,
  updateProfile,
  uploadProfilePicture,
  removeProfilePicture
} = require("../controllers/accountController");

router.use(protect);

router.get("/", getAccountDetails);
router.patch("/profile", updateProfile);
router.post(
  "/profile-picture",
  upload.single("profilePicture"),
  uploadProfilePicture
);
router.delete("/profile-picture", removeProfilePicture);

module.exports = router;
