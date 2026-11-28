
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import api from "../services/api";

const categories = [
  "Books",
  "Electronics",
  "Furniture",
  "Clothing",
  "Accessories",
  "Sports",
  "Other"
];

const conditions = ["New", "Like New", "Good", "Fair"];

const initialForm = {
  title: "",
  description: "",
  price: "",
  stock: "",
  category: "Books",
  condition: "Good"
};

const MyListings = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [editError, setEditError] = useState("");
  const [success, setSuccess] = useState("");
  const handleRemove = async (productId) => {
  const confirmed = window.confirm(
    "Are you sure you want to remove this listing? It will no longer appear in the Marketplace."
  );

  if (!confirmed) return;

  try {
    await api.delete(`/products/my-products/${productId}`);

setProducts((previous) =>
  previous.filter((product) => product._id !== productId)
);
  } catch (error) {
    alert(
      error.response?.data?.message ||
        "Unable to remove this listing. Please try again."
    );
  }
};

  useEffect(() => {
    const fetchMyProducts = async () => {
      try {
        const response = await api.get("/products/my-products");
        setProducts(response.data.products || []);
      } catch (error) {
        setError(
          error.response?.data?.message ||
            "Unable to load your listings. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchMyProducts();
  }, []);

  const openEditModal = (product) => {
    setEditingProduct(product);

    setFormData({
      title: product.title || "",
      description: product.description || "",
      price: product.price ?? "",
      stock: product.stock ?? "",
      category: product.category || "Books",
      condition: product.condition || "Good"
    });

    setEditError("");
    setSuccess("");
  };

  const closeEditModal = () => {
    if (saving) return;

    setEditingProduct(null);
    setFormData(initialForm);
    setEditError("");
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleUpdate = async (event) => {
    event.preventDefault();

    if (!editingProduct || saving) return;

    setEditError("");
    setSuccess("");

    const price = Number(formData.price);
    const stock = Number(formData.stock);

    if (!formData.title.trim() || !formData.description.trim()) {
      setEditError("Please enter a title and description.");
      return;
    }

    if (!Number.isFinite(price) || price < 1) {
      setEditError("Please enter a valid price.");
      return;
    }

    if (!Number.isInteger(stock) || stock < 0) {
      setEditError("Stock must be a whole number of at least 0.");
      return;
    }

    setSaving(true);

    try {
      const response = await api.put(
        `/products/my-products/${editingProduct._id}`,
        {
          ...formData,
          title: formData.title.trim(),
          description: formData.description.trim(),
          price,
          stock
        }
      );

      const updatedProduct = response.data.product;

      setProducts((previous) =>
        previous.map((product) =>
          product._id === updatedProduct._id
            ? updatedProduct
            : product
        )
      );

      setSuccess("Product updated successfully.");

      setTimeout(() => {
        setEditingProduct(null);
        setSuccess("");
      }, 900);
    } catch (error) {
      setEditError(
        error.response?.data?.message ||
          "Unable to update this product. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Navbar />

      <main className="my-listings-page">
        <section className="my-listings-header">
          <div>
            <p className="marketplace-tag">SELLER DASHBOARD</p>
            <h1>My Listings</h1>
            <p>
              Manage the products you have listed on Campus Marketplace.
            </p>
          </div>

          <Link to="/sell" className="my-listings-add-button">
            Add New Listing
          </Link>
        </section>

        <section className="my-listings-content">
          <div className="products-heading">
            <h2>Your Products</h2>
            <span>{products.length} listings</span>
          </div>

          {loading ? (
            <div className="marketplace-message">
              Loading your listings...
            </div>
          ) : error ? (
            <div className="marketplace-message error">
              {error}
            </div>
          ) : products.length === 0 ? (
            <div className="marketplace-empty">
              <h3>You haven't listed anything yet</h3>
              <p>
                Start selling by adding your first product to the marketplace.
              </p>
              <Link to="/sell" className="my-listings-empty-link">
                List Your First Product
              </Link>
            </div>
          ) : (
            <div className="products-grid">
              {products.map((product) => (
                <article className="product-card" key={product._id}>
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
                        ₹{Number(product.price).toLocaleString("en-IN")}
                      </strong>

                      <span>Stock: {product.stock}</span>
                    </div>

                    <div className="my-listing-status">
                      {product.status || "Available"}
                    </div>

                  <div className="my-listing-actions">
  {product.status === "Available" ? (
    <>
      <button
        type="button"
        className="my-listing-edit-button"
        onClick={() => openEditModal(product)}
      >
        Edit Listing
      </button>

      <button
        type="button"
        className="my-listing-remove-button"
        onClick={() => handleRemove(product._id)}
      >
        Remove
      </button>
    </>
  ) : product.status === "Sold" ? (
    <span className="my-listing-sold-notice">
      This item has been sold
    </span>
  ) : (
    <span className="my-listing-sold-notice">
      This listing is inactive
    </span>
  )}
</div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>

      {editingProduct && (
        <div
          className="listing-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeEditModal();
            }
          }}
        >
          <section
            className="listing-edit-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="listing-edit-title"
          >
            <div className="listing-modal-header">
              <div>
                <p className="marketplace-tag">SELLER DASHBOARD</p>
                <h2 id="listing-edit-title">Edit Listing</h2>
                <p>Update your product information.</p>
              </div>

              <button
                type="button"
                className="listing-modal-close"
                onClick={closeEditModal}
                disabled={saving}
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleUpdate}>
              <div className="listing-form-grid">
                <label className="listing-form-field listing-form-full">
                  Product Title
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    maxLength={100}
                    required
                  />
                </label>

                <label className="listing-form-field listing-form-full">
                  Description
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows={4}
                    maxLength={2000}
                    required
                  />
                </label>

                <label className="listing-form-field">
                  Price per unit (₹)
                  <input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleChange}
                    min="1"
                    step="0.01"
                    required
                  />
                </label>

                <label className="listing-form-field">
                  Available Stock
                  <input
                    type="number"
                    name="stock"
                    value={formData.stock}
                    onChange={handleChange}
                    min="0"
                    step="1"
                    required
                  />
                </label>

                <label className="listing-form-field">
                  Category
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    required
                  >
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="listing-form-field">
                  Condition
                  <select
                    name="condition"
                    value={formData.condition}
                    onChange={handleChange}
                    required
                  >
                    {conditions.map((condition) => (
                      <option key={condition} value={condition}>
                        {condition}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {editError && (
                <p className="listing-form-feedback error">
                  {editError}
                </p>
              )}

              {success && (
                <p className="listing-form-feedback success">
                  {success}
                </p>
              )}

              <div className="listing-modal-actions">
                <button
                  type="button"
                  className="listing-cancel-button"
                  onClick={closeEditModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="listing-save-button"
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      <Footer />
    </>
  );
};

export default MyListings;
