
import { Link } from "react-router-dom";
import useAuth from "../context/useAuth";

const Footer = () => {
  const { user } = useAuth();

  return (
    <footer className="footer">
      <div className="footer-content">
        <div>
          <h2>CampusMarket</h2>
          <p>
            Your campus. Your community. Your marketplace.
          </p>
        </div>

        <div className="footer-links">
          <Link to="/">Home</Link>
          <Link to="/products">Marketplace</Link>

          {user ? (
            <>
              <Link to="/account-details">Account Details</Link>
              <Link to="/my-listings">My Listings</Link>
              <Link to="/my-orders">Orders & Analytics</Link>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/signup">Get Started</Link>
            </>
          )}
        </div>
      </div>

      <div className="footer-bottom">
        © {new Date().getFullYear()} CampusMarket. All rights reserved.
      </div>
    </footer>
  );
};

export default Footer;
