import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import api from "../services/api";

const Cart = () => {
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const fetchCart = async () => {
      try {
        const response = await api.get("/cart");

        if (active) {
          setCart(response.data.cart || []);
        }
      } catch (error) {
        if (active) {
          setError(
            error.response?.data?.message ||
              "Unable to load your cart. Please try again."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchCart();

    return () => {
      active = false;
    };
  }, []);

  const updateQuantity = async (productId, newQuantity) => {
    if (newQuantity < 1) return;

    try {
      setUpdating(productId);
      setError("");

      const response = await api.patch(`/cart/${productId}`, {
        quantity: newQuantity
      });

      setCart(response.data.cart || []);
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Unable to update quantity. Please try again."
      );
    } finally {
      setUpdating("");
    }
  };

  const removeItem = async (productId) => {
    try {
      setUpdating(productId);
      setError("");

      const response = await api.delete(`/cart/${productId}`);

      setCart(response.data.cart || []);
    } catch (error) {
      setError(
        error.response?.data?.message ||
          "Unable to remove product from cart."
      );
    } finally {
      setUpdating("");
    }
  };

  const totalQuantity = cart.reduce(
    (total, item) => total + (item.product ? item.quantity : 0),
    0
  );

  const subtotal = cart.reduce((total, item) => {
    if (!item.product) return total;

    return total + Number(item.product.price) * item.quantity;
  }, 0);

  return (
    <>
      <Navbar />

      <main className="cart-page">
        <section className="cart-header">
          <p className="marketplace-tag">YOUR SHOPPING BAG</p>
          <h1>Your Cart</h1>
          <p>Review your selected items before checkout.</p>
        </section>

        <section className="cart-content">
          {loading ? (
            <div className="marketplace-message">
              Loading your cart...
            </div>
          ) : error && cart.length === 0 ? (
            <div className="marketplace-message error">
              {error}
            </div>
          ) : cart.length === 0 ? (
            <div className="cart-empty">
              <h2>Your cart is empty.</h2>

              <p>
                Explore the marketplace and find something worth taking home.
              </p>

              <Link to="/products" className="primary-btn">
                Explore Marketplace
              </Link>
            </div>
          ) : (
            <>
              {error && (
                <div className="marketplace-message error">
                  {error}
                </div>
              )}

              <div className="cart-layout">
                <div className="cart-items">
                  <div className="cart-items-heading">
                    <h2>Cart Items</h2>
                    <span>{cart.length} products</span>
                  </div>

                  {cart.map((item) => {
                    const product = item.product;

                    if (!product) return null;

                    const quantity = item.quantity || 1;
                    const lineTotal = Number(product.price) * quantity;
                    const isUpdating = updating === product._id;

                    return (
                      <article className="cart-item" key={product._id}>
                        <Link
                          to={`/products/${product._id}`}
                          className="cart-item-image"
                        >
                          {product.images?.[0]?.url ? (
                            <img
                              src={product.images[0].url}
                              alt={product.title}
                            />
                          ) : (
                            <div className="no-product-image">
                              No image
                            </div>
                          )}
                        </Link>

                        <div className="cart-item-info">
                          <span className="product-category">
                            {product.condition}
                          </span>

                          <Link
                            to={`/products/${product._id}`}
                            className="cart-item-title"
                          >
                            {product.title}
                          </Link>

                          <span className="cart-item-seller">
                            Sold by {product.seller?.name || "Student"}
                          </span>

                          <strong className="cart-item-price">
                            ₹{Number(product.price).toLocaleString("en-IN")}
                            <span className="cart-unit-label"> / unit</span>
                          </strong>

                          <div className="cart-item-actions">
                            <div className="quantity-control">
                              <button
                                type="button"
                                aria-label="Decrease quantity"
                                disabled={isUpdating || quantity <= 1}
                                onClick={() =>
                                  updateQuantity(product._id, quantity - 1)
                                }
                              >
                                −
                              </button>

                              <span>{quantity}</span>

                              <button
                                type="button"
                                aria-label="Increase quantity"
                                disabled={
                                  isUpdating || quantity >= product.stock
                                }
                                onClick={() =>
                                  updateQuantity(product._id, quantity + 1)
                                }
                              >
                                +
                              </button>
                            </div>

                            <button
                              type="button"
                              className="remove-cart-item"
                              disabled={isUpdating}
                              onClick={() => removeItem(product._id)}
                            >
                              {isUpdating ? "Updating..." : "Remove"}
                            </button>
                          </div>

                          <p className="cart-stock-info">
                            {product.stock} units available
                          </p>

                          <div className="cart-line-total">
                            <span>Item total</span>
                            <strong>
                              ₹{lineTotal.toLocaleString("en-IN")}
                            </strong>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>

                <aside className="cart-summary">
                  <h2>Order Summary</h2>

                  <div className="cart-summary-row">
                    <span>Total units</span>
                    <span>{totalQuantity}</span>
                  </div>

                  <div className="cart-summary-row">
                    <span>Products</span>
                    <span>{cart.length}</span>
                  </div>

                  <div className="cart-summary-row">
                    <span>Subtotal</span>
                    <strong>
                      ₹{subtotal.toLocaleString("en-IN")}
                    </strong>
                  </div>

                  <div className="cart-summary-divider" />

                  <div className="cart-summary-total">
                    <span>Total</span>
                    <strong>
                      ₹{subtotal.toLocaleString("en-IN")}
                    </strong>
                  </div>

                  <Link
  to="/checkout"
  className="primary-btn cart-checkout-btn"
>
  Proceed to Checkout
</Link>

<p className="cart-summary-note">
  Secure payment powered by Razorpay. Campus pickup is available.
</p>

                  <Link
                    to="/products"
                    className="continue-shopping"
                  >
                    Continue Shopping
                  </Link>
                </aside>
              </div>
            </>
          )}
        </section>
      </main>

      <Footer />
    </>
  );
};

export default Cart;
