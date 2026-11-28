
const User = require("../models/User");
const cloudinary = require("../config/cloudinary");

const getAccountDetails = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select(
      "name email phoneNumber phoneVerified emailVerified profilePicture createdAt"
    );

    if (!user) {
      return res.status(404).json({ message: "Account not found." });
    }

    res.json({ user });
  } catch (error) {
    console.error("Get account details error:", error);
    res.status(500).json({ message: "Unable to fetch account details." });
  }
};

const updateProfile = async (req, res) => {
  try {
    const { name } = req.body;

    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({ message: "Name is required." });
    }

    if (name.trim().length > 60) {
      return res.status(400).json({
        message: "Name cannot exceed 60 characters."
      });
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: { name: name.trim() } },
      { new: true, runValidators: true }
    ).select(
      "name email phoneNumber phoneVerified emailVerified profilePicture createdAt"
    );

    if (!user) {
      return res.status(404).json({ message: "Account not found." });
    }

    res.json({
      message: "Profile updated successfully.",
      user
    });
  } catch (error) {
    console.error("Update profile error:", error);
    res.status(500).json({ message: "Unable to update profile." });
  }
};

const uploadProfilePicture = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Please select an image." });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: "Account not found." });
    }

    const uploadResult = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "campus-marketplace/profiles",
          resource_type: "image"
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );

      stream.end(req.file.buffer);
    });

    const previousPublicId = user.profilePicture?.publicId;

    user.profilePicture = {
      url: uploadResult.secure_url,
      publicId: uploadResult.public_id
    };

    await user.save();

    if (previousPublicId) {
      try {
        await cloudinary.uploader.destroy(previousPublicId);
      } catch (deleteError) {
        console.error("Old profile picture cleanup error:", deleteError);
      }
    }

    res.json({
      message: "Profile picture updated successfully.",
      user
    });
  } catch (error) {
    console.error("Upload profile picture error:", error);
    res.status(500).json({ message: "Unable to upload profile picture." });
  }
};

const removeProfilePicture = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: "Account not found." });
    }

    const publicId = user.profilePicture?.publicId;

    user.profilePicture = {
      url: "",
      publicId: ""
    };

    await user.save();

    if (publicId) {
      try {
        await cloudinary.uploader.destroy(publicId);
      } catch (deleteError) {
        console.error("Profile picture cleanup error:", deleteError);
      }
    }

    res.json({
      message: "Profile picture removed successfully.",
      user
    });
  } catch (error) {
    console.error("Remove profile picture error:", error);
    res.status(500).json({ message: "Unable to remove profile picture." });
  }
};

module.exports = {
  getAccountDetails,
  updateProfile,
  uploadProfilePicture,
  removeProfilePicture
};
