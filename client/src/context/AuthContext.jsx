
import { useCallback, useEffect, useState } from "react";

import AuthContext from "./authContextValue";
import api from "../services/api";

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkUser = async () => {
      try {
        const response = await api.get("/auth/me");
        setUser(response.data.user);
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    checkUser();
  }, []);

  const signup = async (name, email, password, phoneNumber) => {
    const response = await api.post("/auth/signup", {
      name,
      email,
      password,
      phoneNumber
    });

    setUser(response.data.user);
    return response.data;
  };

  const login = async (email, password) => {
    const response = await api.post("/auth/login", {
      email,
      password
    });

    setUser(response.data.user);
    return response.data;
  };

  const verifySignupOtp = async (email, otp) => {
    const response = await api.post("/auth/verify-signup-otp", {
      email,
      otp
    });

    setUser(response.data.user);
    return response.data;
  };

  const resendSignupOtp = async (email) => {
    const response = await api.post("/auth/resend-signup-otp", {
      email
    });

    return response.data;
  };

  // Account Details email verification
  const sendAccountVerificationOtp = async () => {
    const response = await api.post(
      "/auth/send-account-verification-otp"
    );

    return response.data;
  };

const updateUser = useCallback((updatedUser) => {
  setUser((previous) => ({
    ...previous,
    ...updatedUser
  }));
}, []);

  const verifyAccountEmailOtp = async (otp) => {
    const response = await api.post(
      "/auth/verify-account-email-otp",
      { otp }
    );

    setUser(response.data.user);
    return response.data;
  };

  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } finally {
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
     value={{
  user,
  loading,
  signup,
  login,
  logout,
  verifySignupOtp,
  resendSignupOtp,
  sendAccountVerificationOtp,
  verifyAccountEmailOtp,
  updateUser
}}
    >
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;
