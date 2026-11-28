
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import api from "../services/api";

function Checkout() {
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [error, setError] = useState("");
  const [paymentError, setPaymentError] = useState("");
  const [success, setSuccess] = useState("");
  const [paidOrderId, setPaidOrderId] = useState("");
const [invoiceLoading, setInvoiceLoading] = useState(false);

  useEffect(() => {
    const fetchCart = async () => {
      try {
        const response = await api.get("/cart");
        setCart(response.data.cart || []);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load your cart."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchCart();
  }, []);

  const validItems = cart.filter(
    (item) => item.product && item.quantity > 0
  );

  const totalQuantity = validItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const subtotal = validItems.reduce(
    (total, item) =>
      total + Number(item.product.price) * item.quantity,
    0
  );

  const formatPrice = (price) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2
    }).format(price);
const handleDownloadInvoice = async () => {
  if (!paidOrderId || invoiceLoading) return;

  try {
    setInvoiceLoading(true);

    const response = await api.get(
  `/history/${paidOrderId}/invoice`,
  { responseType: "blob" }
);

    const file = new Blob([response.data], {
      type: "application/pdf"
    });

    const fileUrl = window.URL.createObjectURL(file);
    const link = document.createElement("a");

    link.href = fileUrl;
    link.download = `Campus-Marketplace-Invoice-${paidOrderId.slice(-8)}.pdf`;

    document.body.appendChild(link);
    link.click();
    link.remove();

    window.URL.revokeObjectURL(fileUrl);
  } catch (error) {
    console.error("Invoice download error:", error);
    alert("Unable to download your invoice. Please try again from Order History.");
  } finally {
    setInvoiceLoading(false);
  }
};

  const handlePayment = async () => {
    if (paymentLoading || validItems.length === 0) return;

    setPaymentError("");
    setSuccess("");

    if (!window.Razorpay) {
      setPaymentError(
        "Razorpay could not be loaded. Please refresh the page and try again."
      );
      return;
    }

    try {
      setPaymentLoading(true);

      // Create a payment order on our backend
      const orderResponse = await api.post("/payments/create-payment");

      const {
        orderId,
        razorpayOrderId,
        amount,
        currency,
        keyId
      } = orderResponse.data;

      if (!razorpayOrderId || !keyId || !amount) {
        throw new Error("Invalid payment order response.");
      }

      const options = {
        key: keyId,
        amount,
        currency,
        name: "Campus Marketplace",
        description: "Campus Marketplace Purchase",
        order_id: razorpayOrderId,

        theme: {
          color: "#1d1d1f"
        },

        handler: async (paymentResponse) => {
          try {
            setPaymentError("");

            // Verify payment on our backend
            const verificationResponse = await api.post(
  "/payments/verify-payment",
  paymentResponse
);

            const confirmedOrderId =
  verificationResponse.data.orderId || orderId;

setCart([]);
setPaidOrderId(confirmedOrderId);

setSuccess(
  `Payment successful! Your order has been confirmed. Order ID: ${confirmedOrderId}`
);
          } catch (err) {
            console.error("Payment verification error:", err);

            setPaymentError(
              "Payment may have been completed, but order confirmation failed. Please do not attempt another payment yet. Contact support with your payment details."
            );
          } finally {
            setPaymentLoading(false);
          }
        },

        modal: {
          ondismiss: () => {
            setPaymentLoading(false);
          }
        }
      };

      const razorpayInstance = new window.Razorpay(options);

      razorpayInstance.on("payment.failed", (response) => {
        console.error("Razorpay payment failed:", response.error);

        setPaymentError(
          response.error?.description ||
          "Payment failed. Please try again."
        );

        setPaymentLoading(false);
      });

      razorpayInstance.open();

    } catch (err) {
      console.error("Payment initiation error:", err);

      setPaymentError(
        err.response?.data?.message ||
        err.message ||
        "Unable to initiate payment. Please try again."
      );

      setPaymentLoading(false);
    }
  };

  return (
    <>
      <Navbar />

      <main className="checkout-page">
        <div className="checkout-container">
          <div className="checkout-heading">
            <p className="checkout-eyebrow">YOUR PURCHASE</p>
            <h1>Checkout</h1>
            <p>Review your order before proceeding to payment.</p>
          </div>

          {loading ? (
            <div className="checkout-state">
              Loading your order...
            </div>
          ) : error ? (
            <div className="checkout-state checkout-error">
              {error}
            </div>
          ) : success ? (
            <div className="checkout-empty">
              <h2>Order confirmed</h2>
              <p>{success}</p>
              <Link to="/my-orders" className="checkout-back-btn">
  View your orders
</Link>
              <button
  type="button"
  className="checkout-back-btn"
  onClick={handleDownloadInvoice}
  disabled={invoiceLoading}
>
  {invoiceLoading ? "Preparing Invoice..." : "Download Invoice"}
</button>
            </div>
          ) : validItems.length === 0 ? (
            <div className="checkout-empty">
              <h2>Your cart is empty</h2>
              <p>Add some products before proceeding to checkout.</p>
              <Link to="/products" className="checkout-back-btn">
                Explore marketplace
              </Link>
            </div>
          ) : (
            <div className="checkout-layout">
              <section className="checkout-items">
                <div className="checkout-section-heading">
                  <h2>Order details</h2>
                  <span>{totalQuantity} items</span>
                </div>

                {validItems.map((item) => {
                  const product = item.product;
                  const image = product.images?.[0]?.url;

                  return (
                    <div
                      className="checkout-item"
                      key={product._id}
                    >
                      <div className="checkout-item-image">
                        {image ? (
                          <img src={image} alt={product.title} />
                        ) : (
                          <div className="checkout-image-placeholder">
                            No image
                          </div>
                        )}
                      </div>

                      <div className="checkout-item-info">
                        <h3>{product.title}</h3>
                        <p>{product.condition || "Product"}</p>
                        <span>Quantity: {item.quantity}</span>
                      </div>

                      <div className="checkout-item-price">
                        <span>
                          {formatPrice(product.price)} each
                        </span>
                        <strong>
                          {formatPrice(
                            Number(product.price) * item.quantity
                          )}
                        </strong>
                      </div>
                    </div>
                  );
                })}
              </section>

              <aside className="checkout-summary">
                <h2>Order summary</h2>

                <div className="checkout-summary-row">
                  <span>Total items</span>
                  <span>{totalQuantity}</span>
                </div>

                <div className="checkout-summary-row">
                  <span>Subtotal</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>

                <div className="checkout-summary-row">
                  <span>Campus pickup</span>
                  <span>Free</span>
                </div>

                <div className="checkout-summary-divider" />

                <div className="checkout-total-row">
                  <span>Total amount</span>
                  <strong>{formatPrice(subtotal)}</strong>
                </div>

                <div className="checkout-pickup">
                  <h3>Fulfilment method</h3>
                  <p>Campus pickup</p>
                  <span>
                    Coordinate collection with the seller after your
                    order is confirmed.
                  </span>
                </div>

                {paymentError && (
                  <p className="checkout-error" role="alert">
                    {paymentError}
                  </p>
                )}

                <button
                  type="button"
                  className="checkout-pay-btn"
                  onClick={handlePayment}
                  disabled={paymentLoading || validItems.length === 0}
                >
                  {paymentLoading
                    ? "Processing..."
                    : "Continue to payment"}
                </button>

                <p className="checkout-payment-note">
                  Secure payment powered by Razorpay.
                </p>

                <Link to="/cart" className="checkout-edit-link">
                  Return to cart
                </Link>
              </aside>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}

export default Checkout;
