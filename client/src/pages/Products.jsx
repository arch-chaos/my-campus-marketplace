
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import api from "../services/api";

const categories = [
  "All",
  "Books",
  "Electronics",
  "Furniture",
  "Clothing",
  "Accessories",
  "Sports",
  "Other"
];

const Products = () => {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [wishlistIds, setWishlistIds] = useState(new Set());
  const [wishlistLoading, setWishlistLoading] = useState(new Set());
  const [wishlistError, setWishlistError] = useState("");

  // Fetch marketplace products
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await api.get("/products");
        setProducts(response.data.products || []);
      } catch (error) {
        setError(
          error.response?.data?.message ||
            "Unable to load products. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Fetch the logged-in user's wishlist
  useEffect(() => {
    const fetchWishlist = async () => {
      try {
        const response = await api.get("/wishlist");

        const wishlist = response.data.wishlist || [];

        const savedIds = wishlist
          .map((item) =>
            typeof item === "string" ? item : item?._id
          )
          .filter(Boolean);

        setWishlistIds(new Set(savedIds));
      } catch (error) {
        // Guests can browse products without loading a wishlist.
        if (error.response?.status !== 401) {
          console.error("Unable to load wishlist:", error);
        }
      }
    };

    fetchWishlist();
  }, []);

  // Add or remove a product from wishlist
  const toggleWishlist = async (event, productId) => {
    console.log("Wishlist button clicked:", productId);
    event.preventDefault();
    event.stopPropagation();

    if (wishlistLoading.has(productId)) return;

    setWishlistError("");

    setWishlistLoading((previous) => {
      const updated = new Set(previous);
      updated.add(productId);
      return updated;
    });

    try {
      if (wishlistIds.has(productId)) {
        await api.delete(`/wishlist/${productId}`);

        setWishlistIds((previous) => {
          const updated = new Set(previous);
          updated.delete(productId);
          return updated;
        });
      } else {
        await api.post(`/wishlist/${productId}`);

        setWishlistIds((previous) => {
          const updated = new Set(previous);
          updated.add(productId);
          return updated;
        });
      }
    } catch (error) {
      if (error.response?.status === 401) {
        navigate("/login");
      } else {
        setWishlistError(
          error.response?.data?.message ||
            "Unable to update wishlist. Please try again."
        );
      }
    } finally {
      setWishlistLoading((previous) => {
        const updated = new Set(previous);
        updated.delete(productId);
        return updated;
      });
    }
  };

  const filteredProducts = products.filter((product) => {
    const title = product.title || "";
    const description = product.description || "";

    const matchesSearch =
      title.toLowerCase().includes(search.toLowerCase()) ||
      description.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      category === "All" || product.category === category;

    return matchesSearch && matchesCategory;
  });

  return (
    <>
      <Navbar />

      <main className="marketplace-page">
        <section className="marketplace-header">
          <p className="marketplace-tag">CAMPUS MARKETPLACE</p>

          <h1>Find your next great deal.</h1>

          <p>
            Buy and sell essentials with students from your campus.
          </p>

          <input
            type="text"
            placeholder="Search books, electronics, furniture..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="marketplace-search"
            aria-label="Search products"
          />
        </section>

        <section className="marketplace-content">
          <div className="category-list">
            {categories.map((item) => (
              <button
                key={item}
                type="button"
                className={
                  category === item
                    ? "category-button active"
                    : "category-button"
                }
                onClick={() => setCategory(item)}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="products-heading">
            <h2>Explore Products</h2>
            <span>{filteredProducts.length} items</span>
          </div>

          {wishlistError && (
            <div className="marketplace-message error">
              {wishlistError}
            </div>
          )}

          {loading ? (
            <div className="marketplace-message">
              Loading products...
            </div>
          ) : error ? (
            <div className="marketplace-message error">
              {error}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="marketplace-empty">
              <h3>No products found</h3>

              <p>
                {products.length === 0
                  ? "Be the first student to list something for sale!"
                  : "Try another search or category."}
              </p>
            </div>
          ) : (
            <div className="products-grid">
              {filteredProducts.map((product) => {
                const isSaved = wishlistIds.has(product._id);
                const isUpdating = wishlistLoading.has(product._id);

                return (
                  <Link
                    to={`/products/${product._id}`}
                    className="product-card-link"
                    key={product._id}
                    aria-label={`View ${product.title}`}
                  >
                    <article className="product-card">
                      <div className="product-image">
                        {product.images?.[0]?.url ? (
                          <img
                            src={product.images[0].url}
                            alt={product.title}
                          />
                        ) : (
                          <div className="no-product-image">
                            No image available
                          </div>
                        )}

                        <span className="condition-label">
                          {product.condition}
                        </span>

                        <button
                          type="button"
                          className={`wishlist-heart-button ${
                            isSaved ? "saved" : ""
                          }`}
                          onClick={(event) =>
                            toggleWishlist(event, product._id)
                          }
                          disabled={isUpdating}
                          aria-label={
                            isSaved
                              ? "Remove from wishlist"
                              : "Add to wishlist"
                          }
                          title={
                            isSaved
                              ? "Remove from wishlist"
                              : "Add to wishlist"
                          }
                        >
                          {isUpdating ? "…" : isSaved ? "♥" : "♡"}
                        </button>
                      </div>

                      <div className="product-card-info">
                        <span className="product-category">
                          {product.category}
                        </span>

                        <h3>{product.title}</h3>

                        <p className="product-description">
                          {product.description}
                        </p>

                        <div className="product-card-bottom">
                          <strong>
                            ₹
                            {Number(product.price).toLocaleString("en-IN")}
                          </strong>

                          <span>
                            By {product.seller?.name || "Student"}
                          </span>
                        </div>
                      </div>
                    </article>
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </>
  );
};

export default Products;
