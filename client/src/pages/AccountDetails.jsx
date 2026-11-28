
import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import useAuth from "../context/useAuth";
import api from "../services/api";

const AccountDetails = () => {
  const {
    user,
    sendAccountVerificationOtp,
    verifyAccountEmailOtp,
    updateUser
  } = useAuth();

  const [account, setAccount] = useState(user);
  const [name, setName] = useState(user?.name || "");
  const [profileLoading, setProfileLoading] = useState(false);
  const [pictureLoading, setPictureLoading] = useState(false);
  const [profileMessage, setProfileMessage] = useState("");
  const [profileError, setProfileError] = useState("");

  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Phone verification state
  const [phoneNumber, setPhoneNumber] = useState(
    user?.phoneNumber || ""
  );
  const [phoneOtp, setPhoneOtp] = useState("");
  const [phoneOtpSent, setPhoneOtpSent] = useState(false);
  const [phoneLoading, setPhoneLoading] = useState(false);
  const [phoneMessage, setPhoneMessage] = useState("");
  const [phoneError, setPhoneError] = useState("");

  useEffect(() => {
    const fetchAccount = async () => {
      try {
        const response = await api.get("/account");
        const accountData = response.data.user;

        setAccount(accountData);
        setName(accountData.name || "");
        setPhoneNumber(accountData.phoneNumber || "");
        updateUser(accountData);
      } catch (err) {
        setProfileError(
          err.response?.data?.message ||
          "Unable to load account details."
        );
      }
    };

fetchAccount();
}, [updateUser]);
  const handleUpdateProfile = async (e) => {
    e.preventDefault();

    try {
      setProfileLoading(true);
      setProfileMessage("");
      setProfileError("");

      const response = await api.patch("/account/profile", {
        name
      });

      setAccount(response.data.user);
      updateUser(response.data.user);
      setProfileMessage(response.data.message);
    } catch (err) {
      setProfileError(
        err.response?.data?.message ||
        "Unable to update your profile."
      );
    } finally {
      setProfileLoading(false);
    }
  };

  const handlePictureUpload = async (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setProfileError("Please select a valid image.");
      e.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setProfileError("Image size cannot exceed 5 MB.");
      e.target.value = "";
      return;
    }

    try {
      setPictureLoading(true);
      setProfileMessage("");
      setProfileError("");

      const formData = new FormData();
      formData.append("profilePicture", file);

      const response = await api.post(
        "/account/profile-picture",
        formData
      );

      setAccount(response.data.user);
      updateUser(response.data.user);
      setProfileMessage(response.data.message);
    } catch (err) {
      setProfileError(
        err.response?.data?.message ||
        "Unable to upload profile picture."
      );
    } finally {
      setPictureLoading(false);
      e.target.value = "";
    }
  };

  const handleRemovePicture = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to remove your profile picture?"
    );

    if (!confirmed) return;

    try {
      setPictureLoading(true);
      setProfileMessage("");
      setProfileError("");

      const response = await api.delete(
        "/account/profile-picture"
      );

      setAccount(response.data.user);
      updateUser(response.data.user);
      setProfileMessage(response.data.message);
    } catch (err) {
      setProfileError(
        err.response?.data?.message ||
        "Unable to remove profile picture."
      );
    } finally {
      setPictureLoading(false);
    }
  };

  // Email verification
  const handleSendOtp = async () => {
    try {
      setLoading(true);
      setMessage("");
      setError("");

      const response = await sendAccountVerificationOtp();

      setOtpSent(true);
      setMessage(response.message);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to send verification code."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setMessage("");
      setError("");

      const response = await verifyAccountEmailOtp(otp);

      setAccount(response.user);
      updateUser(response.user);
      setOtp("");
      setOtpSent(false);
      setMessage(response.message);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Email verification failed."
      );
    } finally {
      setLoading(false);
    }
  };

  // Send phone verification OTP to registered email
  const handleSendPhoneOtp = async () => {
    try {
      setPhoneLoading(true);
      setPhoneMessage("");
      setPhoneError("");

      const response = await api.post(
        "/auth/send-phone-change-otp",
        { phoneNumber }
      );

      setPhoneOtpSent(true);
      setPhoneOtp("");
      setPhoneMessage(response.data.message);
    } catch (err) {
      setPhoneError(
        err.response?.data?.message ||
        "Unable to send phone verification code."
      );
    } finally {
      setPhoneLoading(false);
    }
  };

  // Verify email OTP and save phone number
  const handleVerifyPhoneOtp = async (e) => {
    e.preventDefault();

    try {
      setPhoneLoading(true);
      setPhoneMessage("");
      setPhoneError("");

      const response = await api.post(
        "/auth/verify-phone-change-otp",
        {
          phoneNumber,
          otp: phoneOtp
        }
      );

      setAccount((previous) => ({
        ...previous,
        ...response.data.user
      }));

      setPhoneNumber(response.data.user.phoneNumber);
      updateUser(response.data.user);

      setPhoneOtp("");
      setPhoneOtpSent(false);
      setPhoneMessage(response.data.message);
    } catch (err) {
      setPhoneError(
        err.response?.data?.message ||
        "Phone number verification failed."
      );
    } finally {
      setPhoneLoading(false);
    }
  };

  const handleChangePhone = () => {
    setPhoneOtpSent(false);
    setPhoneOtp("");
    setPhoneMessage("");
    setPhoneError("");
  };

  const currentName = account?.name || user?.name || "User";
  const profilePicture = account?.profilePicture?.url;

  return (
    <>
      <Navbar />

      <main className="account-page">
        <div className="account-container">
          <h1>Account Details</h1>

          <p className="account-description">
            Manage your personal information and account security.
          </p>

          <section className="account-card">
            <h2>Profile Picture</h2>

            <div className="account-profile-picture-section">
              {profilePicture ? (
                <img
                  src={profilePicture}
                  alt="Profile"
                  className="account-profile-picture"
                />
              ) : (
                <div className="account-profile-placeholder">
                  {currentName.charAt(0).toUpperCase()}
                </div>
              )}

              <div className="account-picture-actions">
                <label
                  htmlFor="profile-picture-upload"
                  className="auth-button account-upload-label"
                >
                  {pictureLoading ? "Please wait..." : "Upload Picture"}
                </label>

                <input
                  id="profile-picture-upload"
                  type="file"
                  accept="image/*"
                  onChange={handlePictureUpload}
                  disabled={pictureLoading}
                  hidden
                />

                {profilePicture && (
                  <button
                    type="button"
                    className="auth-secondary-button"
                    onClick={handleRemovePicture}
                    disabled={pictureLoading}
                  >
                    Remove Picture
                  </button>
                )}
              </div>
            </div>

            <p className="account-description">
              Choose an image up to 5 MB. Supported image formats depend
              on your browser and Cloudinary configuration.
            </p>
          </section>

          <section className="account-card">
            <h2>Personal Information</h2>

            <form onSubmit={handleUpdateProfile}>
              <div className="account-detail-row">
                <label htmlFor="account-name">Full Name</label>
                <input
                  id="account-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={60}
                  required
                />
              </div>

              <div className="account-detail-row">
                <span>Email Address</span>
                <strong>
                  {account?.email || user?.email || "Not available"}
                </strong>
              </div>

              <button
                type="submit"
                className="auth-button"
                disabled={
                  profileLoading ||
                  !name.trim() ||
                  name.trim() === (account?.name || user?.name)
                }
              >
                {profileLoading ? "Saving..." : "Save Changes"}
              </button>
            </form>

            {profileMessage && (
              <p className="success-message">{profileMessage}</p>
            )}

            {profileError && (
              <p className="error-message">{profileError}</p>
            )}
          </section>

          <section className="account-card">
            <h2>Phone Number</h2>

            <div className="account-detail-row">
              <span>Verification Status</span>

              <strong
                className={
                  account?.phoneVerified
                    ? "verification-verified"
                    : "verification-pending"
                }
              >
                {account?.phoneVerified ? "Verified" : "Not Verified"}
              </strong>
            </div>

            <form
              onSubmit={
                phoneOtpSent
                  ? handleVerifyPhoneOtp
                  : (e) => {
                      e.preventDefault();
                      handleSendPhoneOtp();
                    }
              }
            >
              <div className="account-detail-row">
                <label htmlFor="account-phone">
                  Mobile Number
                </label>

                <input
                  id="account-phone"
                  type="tel"
                  inputMode="tel"
                  placeholder="Enter 10-digit mobile number"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  maxLength={13}
                  disabled={phoneOtpSent || phoneLoading}
                  required
                />
              </div>

              {phoneOtpSent && (
                <div className="account-detail-row">
                  <label htmlFor="phone-otp">
                    Email Verification OTP
                  </label>

                  <input
                    id="phone-otp"
                    type="text"
                    inputMode="numeric"
                    placeholder="Enter six-digit OTP"
                    value={phoneOtp}
                    onChange={(e) =>
                      setPhoneOtp(
                        e.target.value.replace(/\D/g, "").slice(0, 6)
                      )
                    }
                    maxLength={6}
                    required
                  />
                </div>
              )}

              <button
                type="submit"
                className="auth-button"
                disabled={
                  phoneLoading ||
                  (phoneOtpSent
                    ? phoneOtp.length !== 6
                    : !phoneNumber.trim())
                }
              >
                {phoneLoading
                  ? "Please wait..."
                  : phoneOtpSent
                    ? "Verify and Save Number"
                    : account?.phoneNumber
                      ? "Change Phone Number"
                      : "Add Phone Number"}
              </button>
            </form>

            {phoneOtpSent && (
              <div className="account-picture-actions">
                <button
                  type="button"
                  className="auth-secondary-button"
                  onClick={handleSendPhoneOtp}
                  disabled={phoneLoading}
                >
                  Resend OTP
                </button>

                <button
                  type="button"
                  className="auth-secondary-button"
                  onClick={handleChangePhone}
                  disabled={phoneLoading}
                >
                  Change Number
                </button>
              </div>
            )}

            <p className="account-description">
              A verification code will be sent to your registered email
              address. Your phone number will be saved after successful
              verification.
            </p>

            {phoneMessage && (
              <p className="success-message">{phoneMessage}</p>
            )}

            {phoneError && (
              <p className="error-message">{phoneError}</p>
            )}
          </section>

          <section className="account-card">
            <h2>Email Verification</h2>

            <div className="account-detail-row">
              <span>Verification Status</span>

              <strong
                className={
                  account?.emailVerified
                    ? "verification-verified"
                    : "verification-pending"
                }
              >
                {account?.emailVerified ? "Verified" : "Not Verified"}
              </strong>
            </div>

            {account?.emailVerified ? (
              <p className="account-description">
                Your email address has been successfully verified.
              </p>
            ) : (
              <>
                <p className="account-description">
                  Verify your email to unlock product listing and purchasing.
                </p>

                {!otpSent ? (
                  <button
                    type="button"
                    className="auth-button"
                    onClick={handleSendOtp}
                    disabled={loading}
                  >
                    {loading ? "Sending..." : "Send Verification OTP"}
                  </button>
                ) : (
                  <form onSubmit={handleVerifyOtp}>
                    <label htmlFor="account-otp">
                      Enter the six-digit OTP
                    </label>

                    <input
                      id="account-otp"
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      placeholder="Enter OTP"
                      value={otp}
                      onChange={(e) =>
                        setOtp(e.target.value.replace(/\D/g, ""))
                      }
                      required
                    />

                    <button
                      type="submit"
                      className="auth-button"
                      disabled={loading || otp.length !== 6}
                    >
                      {loading ? "Verifying..." : "Verify Email"}
                    </button>

                    <button
                      type="button"
                      className="auth-secondary-button"
                      onClick={handleSendOtp}
                      disabled={loading}
                    >
                      Resend OTP
                    </button>
                  </form>
                )}
              </>
            )}

            {message && (
              <p className="success-message">{message}</p>
            )}

            {error && (
              <p className="error-message">{error}</p>
            )}
          </section>
        </div>
      </main>

      <Footer />
    </>
  );
};

export default AccountDetails;
