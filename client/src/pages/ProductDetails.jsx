
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import api from "../services/api";
import useAuth from "../context/useAuth";

const ProductDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();

  const [product, setProduct] = useState(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [addingToCart, setAddingToCart] = useState(false);
  const [cartMessage, setCartMessage] = useState("");
  const [cartError, setCartError] = useState(false);

  const [isWishlisted, setIsWishlisted] = useState(false);
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [wishlistMessage, setWishlistMessage] = useState("");
  const [wishlistError, setWishlistError] = useState(false);

  // Fetch product details
  useEffect(() => {
    let isMounted = true;

    const fetchProduct = async () => {
      try {
        const response = await api.get(`/products/${id}`);

        if (isMounted) {
          setProduct(response.data.product || response.data);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message || "Unable to load this product."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchProduct();

    return () => {
      isMounted = false;
    };
  }, [id]);

  // Check whether this product is already in wishlist
  useEffect(() => {
    let isMounted = true;

    const fetchWishlist = async () => {
      if (!user || !product?._id) {
        setIsWishlisted(false);
        return;
      }

      try {
        const response = await api.get("/wishlist");
        const wishlist = response.data.wishlist || [];

        const exists = wishlist.some((item) => {
          const productId =
            typeof item === "string" ? item : item?._id;

          return productId === product._id;
        });

        if (isMounted) {
          setIsWishlisted(exists);
        }
      } catch (err) {
        if (err.response?.status !== 401) {
          console.error("Unable to check wishlist:", err);
        }
      }
    };

    fetchWishlist();

    return () => {
      isMounted = false;
    };
  }, [user, product?._id]);

  const formatPrice = (price) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(price);

  // Add product to cart
  const handleAddToCart = async () => {
    if (!user) {
      setCartError(true);
      setCartMessage("Please log in to add products to your cart.");
      return;
    }

    try {
      setAddingToCart(true);
      setCartMessage("");
      setCartError(false);

      await api.post("/cart", {
        productId: product._id
      });

      setCartMessage("Product added to your cart successfully.");
    } catch (err) {
      setCartError(true);
      setCartMessage(
        err.response?.data?.message ||
          "Unable to add this product to your cart."
      );
    } finally {
      setAddingToCart(false);
    }
  };

  // Add or remove product from wishlist
  const handleToggleWishlist = async () => {
    if (!user) {
      setWishlistError(true);
      setWishlistMessage("Please log in to save products to your wishlist.");
      return;
    }

    try {
      setWishlistLoading(true);
      setWishlistMessage("");
      setWishlistError(false);

      if (isWishlisted) {
        await api.delete(`/wishlist/${product._id}`);
        setIsWishlisted(false);
        setWishlistMessage("Removed from your wishlist.");
      } else {
        await api.post(`/wishlist/${product._id}`);
        setIsWishlisted(true);
        setWishlistMessage("Added to your wishlist.");
      }
    } catch (err) {
      setWishlistError(true);
      setWishlistMessage(
        err.response?.data?.message ||
          "Unable to update your wishlist."
      );
    } finally {
      setWishlistLoading(false);
    }
  };

  const sellerId = product?.seller?._id || product?.seller;
  const currentUserId = user?._id || user?.id;

  const isOwnProduct =
    Boolean(user && sellerId && currentUserId) &&
    sellerId.toString() === currentUserId.toString();

  return (
    <>
      <Navbar />

      <main className="product-details-page">
        <div className="product-details-container">
          <Link to="/products" className="back-link">
            ← Back to marketplace
          </Link>

          {loading && (
            <div className="details-state">
              <p>Loading product...</p>
            </div>
          )}

          {!loading && error && (
            <div className="details-state">
              <h2>Product unavailable</h2>
              <p>{error}</p>

              <Link to="/products" className="details-back-button">
                Return to marketplace
              </Link>
            </div>
          )}

          {!loading && !error && product && (
            <div className="product-details-layout">
              <section className="details-gallery">
                <div className="main-product-image">
                  {product.images?.length > 0 ? (
                    <img
                      src={product.images[selectedImage]?.url}
                      alt={product.title}
                    />
                  ) : (
                    <div className="no-product-image">
                      No image available
                    </div>
                  )}
                </div>

                {product.images?.length > 1 && (
                  <div className="thumbnail-list">
                    {product.images.map((image, index) => (
                      <button
                        type="button"
                        key={image.publicId || index}
                        className={`thumbnail ${
                          selectedImage === index ? "active" : ""
                        }`}
                        onClick={() => setSelectedImage(index)}
                        aria-label={`View image ${index + 1}`}
                      >
                        <img
                          src={image.url}
                          alt={`${product.title} ${index + 1}`}
                        />
                      </button>
                    ))}
                  </div>
                )}
              </section>

              <section className="product-details-info">
                <div className="details-labels">
                  <span>{product.category}</span>
                  <span>{product.condition}</span>
                </div>

                <h1>{product.title}</h1>

                <p className="details-price">
                  {formatPrice(product.price)}
                </p>

                {!isOwnProduct && (
                  <button
                    type="button"
                    className={`details-wishlist-button ${
                      isWishlisted ? "saved" : ""
                    }`}
                    onClick={handleToggleWishlist}
                    disabled={wishlistLoading}
                  >
                    <span>{isWishlisted ? "♥" : "♡"}</span>
                    {wishlistLoading
                      ? "Updating..."
                      : isWishlisted
                        ? "Saved to Wishlist"
                        : "Add to Wishlist"}
                  </button>
                )}

                {wishlistMessage && (
                  <div
                    className={`wishlist-feedback ${
                      wishlistError ? "wishlist-feedback-error" : ""
                    }`}
                  >
                    <p>{wishlistMessage}</p>

                    {wishlistError && !user && (
                      <Link to="/login">Log in</Link>
                    )}
                  </div>
                )}

                <div className="details-divider" />

                <div className="details-description">
                  <h2>Product description</h2>
                  <p>{product.description}</p>
                </div>

                <div className="details-divider" />

                <div className="seller-information">
                  <h2>Seller information</h2>

                  <div className="seller-profile">
                    <div className="seller-avatar">
                      {(product.seller?.name || "S")
                        .charAt(0)
                        .toUpperCase()}
                    </div>

                    <div>
                      <strong>
                        {product.seller?.name || "Campus seller"}
                      </strong>
                      <p>Campus Marketplace seller</p>
                    </div>
                  </div>
                </div>

                <div className="details-note">
                  <strong>Before you buy</strong>
                  <p>
                    Inspect the item before completing your exchange.
                  </p>
                </div>

                {product.status === "Available" ? (
                  <>
                    <button
                      type="button"
                      className="details-add-cart-button"
                      onClick={handleAddToCart}
                      disabled={addingToCart}
                    >
                      {addingToCart ? "Adding..." : "Add to Cart"}
                    </button>

                    {cartMessage && (
                      <div
                        className={`cart-feedback ${
                          cartError ? "cart-feedback-error" : ""
                        }`}
                      >
                        <p>{cartMessage}</p>

                        {cartError && !user && (
                          <Link to="/login">Log in</Link>
                        )}

                        {!cartError && (
                          <Link to="/cart">View Cart</Link>
                        )}
                      </div>
                    )}
                  </>
                ) : (
                  <p className="product-unavailable-message">
                    This product is no longer available.
                  </p>
                )}

                <Link to="/products" className="details-back-button">
                  Explore more products
                </Link>
              </section>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
};

export default ProductDetails;
