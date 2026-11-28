
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import api from "../services/api";

const initialForm = {
  title: "",
  description: "",
  price: "",
  stock: "1",
  category: "",
  condition: ""
};

const SellProduct = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));

    setError("");
    setSuccess("");
  };

  const handleImageChange = (e) => {
    const selectedImages = Array.from(e.target.files || []);

    setError("");
    setSuccess("");

    if (selectedImages.length === 0) {
      return;
    }

    if (images.length + selectedImages.length > 5) {
      setError("You can upload a maximum of 5 images.");
      e.target.value = "";
      return;
    }

    const validTypes = ["image/jpeg", "image/png", "image/webp"];

    const invalidImage = selectedImages.find(
      (file) => !validTypes.includes(file.type)
    );

    if (invalidImage) {
      setError("Only JPG, PNG and WEBP images are allowed.");
      e.target.value = "";
      return;
    }

    const oversizedImage = selectedImages.find(
      (file) => file.size > 5 * 1024 * 1024
    );

    if (oversizedImage) {
      setError("Each image must be smaller than 5 MB.");
      e.target.value = "";
      return;
    }

    const readers = selectedImages.map(
      (file) =>
        new Promise((resolve, reject) => {
          const reader = new FileReader();

          reader.onload = () => {
            resolve({
              file,
              preview: reader.result
            });
          };

          reader.onerror = () => {
            reject(new Error("Unable to read an image."));
          };

          reader.readAsDataURL(file);
        })
    );

    Promise.all(readers)
      .then((newImages) => {
        setImages((previous) => [...previous, ...newImages]);
      })
      .catch(() => {
        setError("Unable to preview the selected images. Please try again.");
      });

    e.target.value = "";
  };

  const removeImage = (indexToRemove) => {
    setImages((previous) =>
      previous.filter((_, index) => index !== indexToRemove)
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (images.length === 0) {
      setError("Please upload at least one product image.");
      return;
    }

    if (!Number.isFinite(Number(form.price)) || Number(form.price) < 1) {
      setError("Please enter a valid product price.");
      return;
    }

    if (
      !Number.isInteger(Number(form.stock)) ||
      Number(form.stock) < 1
    ) {
      setError("Please enter a valid whole-number quantity of at least 1.");
      return;
    }

    const formData = new FormData();

    formData.append("title", form.title.trim());
    formData.append("description", form.description.trim());
    formData.append("price", form.price);
    formData.append("stock", form.stock);
    formData.append("category", form.category);
    formData.append("condition", form.condition);

    images.forEach(({ file }) => {
      formData.append("images", file);
    });

    try {
      setLoading(true);

      await api.post("/products", formData, {
        headers: {
          "Content-Type": "multipart/form-data"
        }
      });

      setSuccess("Your product has been published successfully.");

      setForm(initialForm);
      setImages([]);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to publish your product. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />

      <main className="sell-page">
        <div className="sell-container">
          <div className="sell-heading">
            <Link to="/products" className="back-link">
              ← Back to marketplace
            </Link>

            <h1>Sell an item</h1>

            <p>
              Give your unused items a new home within your campus community.
            </p>
          </div>

          <form className="sell-form" onSubmit={handleSubmit}>
            <div className="form-section">
              <h2>Product information</h2>

              <div className="form-group">
                <label htmlFor="title">Product name</label>

                <input
                  id="title"
                  type="text"
                  name="title"
                  placeholder="e.g. Engineering Mathematics Book"
                  value={form.title}
                  onChange={handleChange}
                  maxLength={100}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="description">Description</label>

                <textarea
                  id="description"
                  name="description"
                  placeholder="Describe your product, its features and any important details..."
                  value={form.description}
                  onChange={handleChange}
                  maxLength={2000}
                  rows={5}
                  required
                />

                <span className="character-count">
                  {form.description.length}/2000 characters
                </span>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="price">Price (₹)</label>

                  <input
                    id="price"
                    type="number"
                    name="price"
                    placeholder="Enter price"
                    value={form.price}
                    onChange={handleChange}
                    min="1"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="stock">Available quantity</label>

                  <input
                    id="stock"
                    type="number"
                    name="stock"
                    placeholder="Enter quantity"
                    value={form.stock}
                    onChange={handleChange}
                    min="1"
                    step="1"
                    required
                  />

                  <span className="character-count">
                    Number of units available for sale.
                  </span>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="category">Category</label>

                  <select
                    id="category"
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select category</option>
                    <option value="Books">Books</option>
                    <option value="Electronics">Electronics</option>
                    <option value="Furniture">Furniture</option>
                    <option value="Clothing">Clothing</option>
                    <option value="Accessories">Accessories</option>
                    <option value="Sports">Sports</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="condition">Product condition</label>

                  <select
                    id="condition"
                    name="condition"
                    value={form.condition}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select condition</option>
                    <option value="New">New</option>
                    <option value="Like New">Like New</option>
                    <option value="Good">Good</option>
                    <option value="Fair">Fair</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="form-section">
              <h2>Product images</h2>

              <p className="section-description">
                Upload up to 5 clear images of your product.
              </p>

              <label htmlFor="images" className="image-upload-area">
                <span className="upload-icon">
                  <svg
                    width="30"
                    height="30"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="3" y="3" width="18" height="18" rx="2" />
                    <circle cx="8.5" cy="8.5" r="1.5" />
                    <path d="m21 15-5-5L5 21" />
                  </svg>
                </span>

                <strong>Click to upload images</strong>

                <span>JPG, PNG or WEBP · Maximum 5 MB per image</span>

                <input
                  id="images"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  onChange={handleImageChange}
                  disabled={images.length >= 5}
                />
              </label>

              {images.length > 0 && (
                <div className="image-preview-grid">
                  {images.map((item, index) => (
                    <div
                      className="image-preview"
                      key={`${item.file.name}-${item.file.lastModified}-${index}`}
                    >
                      <img
                        src={item.preview}
                        alt={`Product preview ${index + 1}`}
                      />

                      <button
                        type="button"
                        className="remove-image-button"
                        onClick={() => removeImage(index)}
                        aria-label={`Remove image ${index + 1}`}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <p className="image-count">
                {images.length} of 5 images selected
              </p>
            </div>

            {error && (
              <div className="form-message error-message">
                {error}
              </div>
            )}

            {success && (
              <div className="form-message success-message">
                {success}
              </div>
            )}

            <div className="sell-actions">
              <button
                type="button"
                className="cancel-button"
                onClick={() => navigate("/products")}
                disabled={loading}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="publish-button"
                disabled={loading}
              >
                {loading ? "Publishing..." : "Publish product"}
              </button>
            </div>
          </form>
        </div>
      </main>

      <Footer />
    </>
  );
};

export default SellProduct;
