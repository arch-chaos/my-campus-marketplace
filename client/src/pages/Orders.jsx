
import { useCallback, useEffect, useState } from "react";
import api from "../services/api";

function Orders() {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [removingId, setRemovingId] = useState(null);
  const [activeTab, setActiveTab] = useState("purchases");

  const fetchData = useCallback(async () => {
    try {
      setError("");

      const [ordersResponse, productsResponse] = await Promise.all([
        api.get("/orders/my-orders"),
        api.get("/products/my-products")
      ]);

      setOrders(ordersResponse.data.orders || []);
      setProducts(productsResponse.data.products || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load your account information."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    const loadData = async () => {
      try {
        const [ordersResponse, productsResponse] = await Promise.all([
          api.get("/orders/my-orders"),
          api.get("/products/my-products")
        ]);

        if (active) {
          setOrders(ordersResponse.data.orders || []);
          setProducts(productsResponse.data.products || []);
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
              "Unable to load your account information."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadData();

    return () => {
      active = false;
    };
  }, []);

  const handleRemove = async (productId) => {
    const confirmed = window.confirm(
      "Are you sure you want to remove this listing?"
    );

    if (!confirmed) return;

    try {
      setRemovingId(productId);

      await api.delete(`/products/my-products/${productId}`);

      setProducts((currentProducts) =>
        currentProducts.map((product) =>
          product._id === productId
            ? { ...product, status: "Inactive" }
            : product
        )
      );
    } catch (err) {
      window.alert(
        err.response?.data?.message ||
          "Unable to remove this listing."
      );
    } finally {
      setRemovingId(null);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  };

  const formatPrice = (price) => {
    return `₹${Number(price).toLocaleString("en-IN")}`;
  };

  if (loading) {
    return (
      <main className="orders-page">
        <div className="orders-loading">
          Loading your orders...
        </div>
      </main>
    );
  }

  return (
    <main className="orders-page">
      <div className="orders-container">

        <header className="orders-header">
          <div>
            <p className="orders-eyebrow">YOUR ACCOUNT</p>
            <h1>Orders & Listings</h1>
            <p className="orders-subtitle">
              Keep track of your purchases and marketplace listings.
            </p>
          </div>
        </header>

        {error && (
          <div className="orders-error">
            <span>{error}</span>
            <button onClick={fetchData}>
              Try again
            </button>
          </div>
        )}

        <div className="orders-tabs">
          <button
            className={activeTab === "purchases" ? "active" : ""}
            onClick={() => setActiveTab("purchases")}
          >
            My Purchases
            <span>{orders.length}</span>
          </button>

          <button
            className={activeTab === "listings" ? "active" : ""}
            onClick={() => setActiveTab("listings")}
          >
            My Listings
            <span>{products.length}</span>
          </button>
        </div>

        {activeTab === "purchases" && (
          <section className="orders-section">
            {orders.length === 0 ? (
              <div className="orders-empty">
                <h3>No purchases yet</h3>
                <p>
                  Your orders will appear here after checkout.
                </p>
              </div>
            ) : (
              <div className="purchase-list">
                {orders.map((order) => (
                  <article
                    className="purchase-card"
                    key={order._id}
                  >
                    <div className="purchase-card-header">
                      <div>
                        <p className="purchase-date">
                          ORDER PLACED · {formatDate(order.createdAt)}
                        </p>

                        <p className="purchase-id">
                          Order #{order._id.slice(-8).toUpperCase()}
                        </p>
                      </div>

                      <span
                        className={`order-status ${
                          order.paymentStatus === "paid"
                            ? "status-paid"
                            : order.paymentStatus === "failed"
                              ? "status-failed"
                              : "status-pending"
                        }`}
                      >
                        {order.paymentStatus}
                      </span>
                    </div>

                    <div className="purchase-items">
                      {order.items.map((item, index) => (
                        <div
                          className="purchase-item"
                          key={`${order._id}-${index}`}
                        >
                          {item.image ? (
                            <img
                              src={item.image}
                              alt={item.title}
                            />
                          ) : (
                            <div className="purchase-image-placeholder" />
                          )}

                          <div className="purchase-item-info">
                            <h3>{item.title}</h3>
                            <p>Quantity: {item.quantity}</p>
                            <p>
                              {formatPrice(item.price)} per unit
                            </p>
                          </div>

                          <strong>
                            {formatPrice(
                              item.price * item.quantity
                            )}
                          </strong>
                        </div>
                      ))}
                    </div>

                    <div className="purchase-card-footer">
                      <span>
                        {order.orderStatus === "confirmed"
                          ? "Order confirmed"
                          : `Order ${order.orderStatus}`}
                      </span>

                      <div>
                        <span>Total</span>
                        <strong>
                          {formatPrice(order.totalAmount)}
                        </strong>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {activeTab === "listings" && (
          <section className="orders-section">
            {products.length === 0 ? (
              <div className="orders-empty">
                <h3>No listings yet</h3>
                <p>
                  Products you list on the marketplace will appear here.
                </p>
              </div>
            ) : (
              <div className="listing-list">
                {products.map((product) => (
                  <article
                    className="listing-card"
                    key={product._id}
                  >
                    {product.images?.[0]?.url ? (
                      <img
                        className="listing-image"
                        src={product.images[0].url}
                        alt={product.title}
                      />
                    ) : (
                      <div className="listing-image-placeholder" />
                    )}

                    <div className="listing-info">
                      <h3>{product.title}</h3>
                      <p>{product.category}</p>

                      <strong>
                        {formatPrice(product.price)}
                      </strong>

                      <p>Stock: {product.stock}</p>
                    </div>

                    <div className="listing-actions">
                      <span
                        className={`listing-status ${
                          product.status === "Available"
                            ? "status-available"
                            : product.status === "Sold"
                              ? "status-sold"
                              : "status-inactive"
                        }`}
                      >
                        {product.status}
                      </span>

                      {product.status === "Available" && (
                        <button
                          className="remove-listing-button"
                          onClick={() => handleRemove(product._id)}
                          disabled={removingId === product._id}
                        >
                          {removingId === product._id
                            ? "Removing..."
                            : "Remove listing"}
                        </button>
                      )}

                      {product.status === "Inactive" && (
                        <span className="listing-removed">
                          Listing removed
                        </span>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

      </div>
    </main>
  );
}

export default Orders;
