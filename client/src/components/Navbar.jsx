
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import useAuth from "../context/useAuth";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [profileOpen, setProfileOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      setProfileOpen(false);
      navigate("/login");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const getInitials = (name) => {
    return name
      ?.split(" ")
      .filter(Boolean)
      .map((part) => part[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
  };

  return (
    <nav className="navbar">
      <Link to="/" className="logo">
        Campus<span>Market.</span>
      </Link>

      <div className="nav-links">
        <Link to="/">Home</Link>
        <Link to="/products">Marketplace</Link>

        {user && (
          <>
            <Link to="/sell">Sell Item</Link>
            <Link to="/wishlist">Wishlist</Link>
            <Link to="/cart">Cart</Link>
          </>
        )}
      </div>

      <div className="nav-actions">
        {user ? (
          <div className="profile-menu">
            <button
              type="button"
              className="profile-trigger"
              onClick={() =>
                setProfileOpen((previous) => !previous)
              }
              aria-expanded={profileOpen}
            >
              {user.profilePicture?.url ? (
                <img
                  src={user.profilePicture.url}
                  alt="Profile"
                  className="profile-avatar"
                />
              ) : (
                <span className="profile-avatar profile-avatar-fallback">
                  {getInitials(user.name)}
                </span>
              )}

              <span className="nav-user">{user.name}</span>

              <span
                className={`profile-chevron ${
                  profileOpen ? "open" : ""
                }`}
              >
                ▼
              </span>
            </button>

            {profileOpen && (
              <div className="profile-dropdown">
                <div className="profile-dropdown-header">
                  <span>Signed in as</span>
                  <strong>{user.name}</strong>
                  <small>{user.email}</small>
                </div>

                <div className="profile-dropdown-divider" />

                <Link
                  to="/my-listings"
                  onClick={() => setProfileOpen(false)}
                >
                  My Listings
                </Link>

                <Link
                  to="/account-details"
                  onClick={() => setProfileOpen(false)}
                >
                  Account Details
                </Link>

                <Link
                  to="/my-orders"
                  onClick={() => setProfileOpen(false)}
                >
                  Orders & Analytics
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        ) : (
          <>
            <Link to="/login" className="nav-login">
              Login
            </Link>

            <Link to="/signup" className="nav-signup">
              Get Started
            </Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
