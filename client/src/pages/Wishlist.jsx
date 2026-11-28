
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

function Wishlist() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionId, setActionId] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let ignore = false;

    const loadWishlist = async () => {
      try {
        const response = await api.get("/wishlist");

        if (!ignore) {
          setProducts(response.data.wishlist || []);
        }
      } catch (err) {
        if (!ignore) {
          setError(
            err.response?.data?.message ||
              "Unable to load your wishlist."
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadWishlist();

    return () => {
      ignore = true;
    };
  }, []);

  const removeFromWishlist = async (productId) => {
    try {
      setActionId(productId);
      setMessage("");

      await api.delete(`/wishlist/${productId}`);

      setProducts((currentProducts) =>
        currentProducts.filter(
          (product) => product._id !== productId
        )
      );

      setMessage("Product removed from wishlist.");
    } catch (err) {
      setMessage(
        err.response?.data?.message ||
          "Unable to remove product."
      );
    } finally {
      setActionId(null);
    }
  };

  const addToCart = async (productId) => {
    try {
      setActionId(productId);
      setMessage("");

      await api.post("/cart", { productId });

      setMessage("Product added to your cart.");
    } catch (err) {
      setMessage(
        err.response?.data?.message ||
          "Unable to add product to cart."
      );
    } finally {
      setActionId(null);
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />

        <main className="wishlist-page">
          <div className="wishlist-content">
            <p className="wishlist-message">
              Loading your wishlist...
            </p>
          </div>
        </main>

        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />

      <main className="wishlist-page">
        <div className="wishlist-header">
          <p className="marketplace-tag">YOUR COLLECTION</p>
          <h1>My Wishlist</h1>
          <p>Products you've saved for later.</p>
        </div>

        <div className="wishlist-content">
          {error && (
            <p className="wishlist-message error">
              {error}
            </p>
          )}

          {message && (
            <p className="wishlist-message">
              {message}
            </p>
          )}

          {!error && products.length === 0 ? (
            <div className="wishlist-empty">
              <h2>Your wishlist is empty</h2>
              <p>
                Save products you're interested in and
                come back to them anytime.
              </p>

              <Link to="/products" className="primary-btn">
                Explore products
              </Link>
            </div>
          ) : (
            <div className="wishlist-grid">
              {products.map((product) => (
                <article
                  className="wishlist-card"
                  key={product._id}
                >
                  <Link
                    to={`/products/${product._id}`}
                    className="wishlist-image"
                  >
                    {product.images?.[0]?.url ? (
                      <img
                        src={product.images[0].url}
                        alt={product.title}
                      />
                    ) : (
                      <div className="wishlist-no-image">
                        No image available
                      </div>
                    )}
                  </Link>

                  <div className="wishlist-card-info">
                    <p className="wishlist-category">
                      {product.condition}
                    </p>

                    <Link
                      to={`/products/${product._id}`}
                      className="wishlist-title"
                    >
                      {product.title}
                    </Link>

                    <p className="wishlist-seller">
                      Sold by {product.seller?.name || "Student"}
                    </p>

                    <p className="wishlist-price">
                      ₹{Number(product.price).toLocaleString("en-IN")}
                      <span> / unit</span>
                    </p>

                    <p className="wishlist-stock">
                      {product.stock} units available
                    </p>

                    <div className="wishlist-actions">
                      <button
                        className="wishlist-cart-btn"
                        onClick={() => addToCart(product._id)}
                        disabled={
                          actionId === product._id ||
                          product.stock < 1
                        }
                      >
                        Add to cart
                      </button>

                      <button
                        className="wishlist-remove-btn"
                        onClick={() =>
                          removeFromWishlist(product._id)
                        }
                        disabled={actionId === product._id}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}

export default Wishlist;
