import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import api from "../services/api";

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [downloadingId, setDownloadingId] = useState(null);

 const fetchOrders = useCallback(async () => {
  try {
    setError("");

    const response = await api.get("/history");
    setOrders(response.data.orders || []);
  } catch (err) {
    setError(
      err.response?.data?.message ||
        "Unable to load your order history."
    );
  } finally {
    setLoading(false);
  }
}, []);

useEffect(() => {
  let active = true;

  const loadOrders = async () => {
    try {
      const response = await api.get("/history");

      if (active) {
        setOrders(response.data.orders || []);
      }
    } catch (err) {
      if (active) {
        setError(
          err.response?.data?.message ||
            "Unable to load your order history."
        );
      }
    } finally {
      if (active) {
        setLoading(false);
      }
    }
  };

  loadOrders();

  return () => {
    active = false;
  };
}, []);

  const formatPrice = (price) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2
    }).format(Number(price) || 0);

  const formatDate = (date) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric"
    });

  const handleDownloadInvoice = async (order) => {
    if (downloadingId) return;

    try {
      setDownloadingId(order._id);

      const response = await api.get(
        `/history/${order._id}/invoice`,
        { responseType: "blob" }
      );

      const file = new Blob([response.data], {
        type: "application/pdf"
      });

      const fileUrl = window.URL.createObjectURL(file);
      const link = document.createElement("a");

      link.href = fileUrl;
      link.download = `Campus-Marketplace-Invoice-${order._id.slice(-8)}.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(fileUrl);
    } catch (err) {
      console.error("Invoice download error:", err);
      alert("Unable to download your invoice. Please try again.");
    } finally {
      setDownloadingId(null);
    }
  };

  const getStatusClass = (status) => {
    if (
      status === "paid" ||
      status === "confirmed" ||
      status === "completed"
    ) {
      return "my-orders-status-success";
    }

    if (status === "failed" || status === "cancelled") {
      return "my-orders-status-danger";
    }

    return "my-orders-status-pending";
  };

  const paidOrders = orders.filter(
    (order) => order.paymentStatus === "paid"
  );

  const totalSpent = paidOrders.reduce(
    (total, order) => total + Number(order.totalAmount || 0),
    0
  );

  return (
    <>
      <Navbar />

      <main className="my-orders-page">
        <div className="my-orders-container">
          <header className="my-orders-header">
            <div>
              <p className="my-orders-eyebrow">YOUR ACCOUNT</p>
              <h1>My Orders</h1>
              <p className="my-orders-subtitle">
                View your purchases, track order details and download invoices.
              </p>
            </div>

            <Link to="/products" className="my-orders-shop-link">
              Explore Marketplace
            </Link>
          </header>

          {!loading && !error && (
            <div className="my-orders-summary">
              <div>
                <span>Total Orders</span>
                <strong>{orders.length}</strong>
              </div>

              <div>
                <span>Successful Payments</span>
                <strong>{paidOrders.length}</strong>
              </div>

              <div>
                <span>Total Spent</span>
                <strong>{formatPrice(totalSpent)}</strong>
              </div>
            </div>
          )}

          {loading ? (
            <div className="my-orders-message">
              <p>Loading your orders...</p>
            </div>
          ) : error ? (
            <div className="my-orders-message">
              <p>{error}</p>
              <button
                onClick={fetchOrders}
                className="my-orders-retry"
              >
                Try Again
              </button>
            </div>
          ) : orders.length === 0 ? (
            <div className="my-orders-empty">
              <h2>No orders yet</h2>
              <p>
                Your purchases will appear here once you place your first order.
              </p>
              <Link
                to="/products"
                className="my-orders-primary-button"
              >
                Explore Marketplace
              </Link>
            </div>
          ) : (
            <section className="my-orders-list">
              {orders.map((order) => (
                <article className="my-order-card" key={order._id}>
                  <div className="my-order-top">
                    <div>
                      <p className="my-order-label">ORDER PLACED</p>
                      <strong>{formatDate(order.createdAt)}</strong>
                    </div>

                    <div>
                      <p className="my-order-label">ORDER NUMBER</p>
                      <strong>
                        #{order._id.slice(-8).toUpperCase()}
                      </strong>
                    </div>

                    <div className="my-order-status-group">
                      <span className="my-order-label">PAYMENT</span>
                      <span
                        className={`my-orders-status ${getStatusClass(
                          order.paymentStatus
                        )}`}
                      >
                        {order.paymentStatus}
                      </span>
                    </div>
                  </div>

                  <div className="my-order-items">
                    {order.items.map((item, index) => (
                      <div
                        className="my-order-item"
                        key={`${order._id}-${index}`}
                      >
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.title}
                            className="my-order-image"
                          />
                        ) : (
                          <div className="my-order-image-placeholder">
                            No image
                          </div>
                        )}

                        <div className="my-order-item-info">
                          <h3>{item.title}</h3>
                          <p>Quantity: {item.quantity}</p>
                          <p>Unit price: {formatPrice(item.price)}</p>
                        </div>

                        <strong className="my-order-line-total">
                          {formatPrice(item.price * item.quantity)}
                        </strong>
                      </div>
                    ))}
                  </div>

                  <div className="my-order-bottom">
                    <div className="my-order-details">
                      <span>
                        Order status:{" "}
                        <strong>{order.orderStatus}</strong>
                      </span>

                      <span>
                        Fulfillment: <strong>Campus Pickup</strong>
                      </span>

                      {order.razorpayPaymentId && (
                        <span>
                          Payment ID:{" "}
                          <strong>{order.razorpayPaymentId}</strong>
                        </span>
                      )}
                    </div>

                    <div className="my-order-total-section">
                      <span>Total Amount</span>
                      <strong>{formatPrice(order.totalAmount)}</strong>

                      {order.paymentStatus === "paid" && (
                        <button
                          type="button"
                          className="my-order-invoice-button"
                          onClick={() => handleDownloadInvoice(order)}
                          disabled={downloadingId === order._id}
                        >
                          {downloadingId === order._id
                            ? "Preparing Invoice..."
                            : "Download Invoice"}
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </section>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}

export default MyOrders;