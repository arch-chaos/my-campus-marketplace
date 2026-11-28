
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import useAuth from "../context/useAuth";

const Signup = () => {
  const {
    signup,
    verifySignupOtp,
    resendSignupOtp
  } = useAuth();

  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [otp, setOtp] = useState("");

  const [otpStage, setOtpStage] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(60);

  useEffect(() => {
    if (!otpStage || resendTimer <= 0) return;

    const timer = setTimeout(() => {
      setResendTimer((previous) => previous - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [otpStage, resendTimer]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");
    setLoading(true);

    try {
      const response = await signup(
        name,
        email,
        password,
        phoneNumber
      );

      setOtpStage(true);
      setResendTimer(60);

      if (response.verificationEmailSent) {
        setMessage(
          "Your account has been created. Enter the verification code sent to your email."
        );
      } else {
        setMessage(
          "Your account has been created, but the verification email could not be sent. You can try sending it again or continue without verification."
        );
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Signup failed."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");
    setLoading(true);

    try {
      await verifySignupOtp(email, otp);
      navigate("/");
    } catch (err) {
      setError(
        err.response?.data?.message || "OTP verification failed."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setError("");
    setMessage("");
    setResendLoading(true);

    try {
      const response = await resendSignupOtp(email);

      setOtp("");
      setResendTimer(60);
      setMessage(response.message);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to resend OTP."
      );
    } finally {
      setResendLoading(false);
    }
  };

  const handleContinue = () => {
    navigate("/");
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <Link to="/" className="logo">
          Campus<span>Market.</span>
        </Link>

        {!otpStage ? (
          <>
            <h1>Create your account</h1>
            <p>Join your campus marketplace community.</p>

            <form onSubmit={handleSubmit}>
              <label>Full Name</label>
              <input
                type="text"
                placeholder="Enter your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={60}
                required
              />

              <label>College Email</label>
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <label>Phone Number</label>
              <input
                type="tel"
                placeholder="Enter your phone number"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                maxLength={20}
                required
              />

              <label>Password</label>
              <input
                type="password"
                placeholder="Minimum 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={8}
                required
              />

              {error && (
                <div className="error-message">{error}</div>
              )}

              <button type="submit" disabled={loading}>
                {loading ? "Creating Account..." : "Create Account"}
              </button>
            </form>

            <div className="auth-switch">
              Already have an account?{" "}
              <Link to="/login">Login</Link>
            </div>
          </>
        ) : (
          <>
            <h1>Verify your email</h1>

            <p>
              Enter the six-digit verification code sent to{" "}
              <strong>{email}</strong>.
            </p>

            {message && (
              <div className="success-message">{message}</div>
            )}

            <form onSubmit={handleVerifyOtp}>
              <label>Verification Code</label>

              <input
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                placeholder="Enter 6-digit OTP"
                value={otp}
                onChange={(e) =>
                  setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                }
                maxLength={6}
                required
              />

              {error && (
                <div className="error-message">{error}</div>
              )}

              <button
                type="submit"
                disabled={loading || otp.length !== 6}
              >
                {loading ? "Verifying..." : "Verify Email"}
              </button>
            </form>

            <button
              type="button"
              className="auth-secondary-button"
              onClick={handleResendOtp}
              disabled={resendLoading || resendTimer > 0}
            >
              {resendLoading
                ? "Sending..."
                : resendTimer > 0
                  ? `Resend OTP in ${resendTimer}s`
                  : "Resend OTP"}
            </button>

            <button
              type="button"
              className="auth-secondary-button"
              onClick={handleContinue}
            >
              Continue without verification
            </button>

            <div className="auth-switch">
              You can verify your email later from Account Details.
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Signup;
