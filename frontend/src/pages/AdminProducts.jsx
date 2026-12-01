import "./AdminProducts.css";
import { useEffect, useState } from "react";

function AdminProducts({ adminToken, onAuthError }) {
  const [products, setProducts] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [stockFilter, setStockFilter] = useState("All");
  const [activeFilter, setActiveFilter] = useState("All");
  const [productSearch, setProductSearch] = useState("");
  const [productSort, setProductSort] = useState("name-asc");
  const [currentProductPage, setCurrentProductPage] = useState(1);
  const productsPerPage = 5;

  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    category: "",
    image: "",
    stock: "",
  });
  const [editingId, setEditingId] = useState(null);

  const [editForm, setEditForm] = useState({
    name: "",
    description: "",
    price: "",
    category: "",
    image: "",
    stock: "",
  });

  async function fetchProducts() {
    try {
      const response = await fetch("http://localhost:5000/api/admin/products", {
        headers: {
          Authorization: `Bearer ${adminToken}`,
        },
      });

      if (response.status === 401) {
        onAuthError();
        throw new Error("Your admin session has expired.");
      }

      if (!response.ok) {
        throw new Error("Could not load products.");
      }

      const data = await response.json();
      setProducts(data);
    } catch (error) {
      setError(error.message);
    }
  }

  useEffect(() => {
    let cancelled = false;

    fetch("http://localhost:5000/api/admin/products", {
      headers: {
        Authorization: `Bearer ${adminToken}`,
      },
    })
      .then((response) => {
        if (response.status === 401) {
          onAuthError();
          throw new Error("Your admin session has expired.");
        }
        if (!response.ok) {
          throw new Error("Could not load products.");
        }

        return response.json();
      })
      .then((data) => {
        if (!cancelled) {
          setProducts(data);
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setError(error.message);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  function handleChange(event) {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });
  }

  function startEditing(product) {
    setEditingId(product.id);

    setEditForm({
      name: product.name,
      description: product.description || "",
      price: product.price,
      category: product.category || "",
      image: product.image || "",
      stock: product.stock,
    });

    setMessage("");
    setError("");
  }

  function cancelEditing() {
    setEditingId(null);
  }

  function handleEditChange(event) {
    setEditForm({
      ...editForm,
      [event.target.name]: event.target.value,
    });
  }

  async function saveProduct(productId) {
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `http://localhost:5000/api/products/${productId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${adminToken}`,
          },
          body: JSON.stringify({
            name: editForm.name,
            description: editForm.description,
            price: Number(editForm.price),
            category: editForm.category,
            image: editForm.image,
            stock: Number(editForm.stock),
          }),
        },
      );

      if (response.status === 401) {
        onAuthError();
        throw new Error("Your admin session has expired.");
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not update product.");
      }

      setProducts((currentProducts) =>
        currentProducts.map((product) =>
          product.id === productId ? data.product : product,
        ),
      );

      setEditingId(null);
      setMessage("Product updated successfully.");
    } catch (error) {
      setError(error.message);
    }
  }

  function confirmProductStatusChange(product) {
    if (
      product.is_active &&
      !window.confirm(
        `Deactivate “${product.name}”? Customers will no longer see it.`,
      )
    ) {
      return;
    }

    toggleProductActive(product);
  }

  async function toggleProductActive(product) {
    setError("");
    setMessage("");

    const newActiveStatus = !product.is_active;

    try {
      const response = await fetch(
        `http://localhost:5000/api/products/${product.id}/active`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${adminToken}`,
          },
          body: JSON.stringify({
            is_active: newActiveStatus,
          }),
        },
      );

      if (response.status === 401) {
        onAuthError();
        throw new Error("Your admin session has expired.");
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not update product status.");
      }

      setProducts((currentProducts) =>
        currentProducts.map((currentProduct) =>
          currentProduct.id === product.id
            ? {
                ...currentProduct,
                is_active: data.is_active,
              }
            : currentProduct,
        ),
      );

      setMessage(data.message);
    } catch (error) {
      setError(error.message);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setMessage("");
    setIsSubmitting(true);

    try {
      const response = await fetch("http://localhost:5000/api/products", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          name: form.name,
          description: form.description,
          price: Number(form.price),
          category: form.category,
          image: form.image,
          stock: Number(form.stock),
        }),
      });

      if (response.status === 401) {
        onAuthError();
        throw new Error("Your admin session has expired.");
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not add product.");
      }

      setMessage("Product added successfully.");

      setForm({
        name: "",
        description: "",
        price: "",
        category: "",
        image: "",
        stock: "",
      });

      await fetchProducts();
    } catch (error) {
      setError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  const normalizedProductSearch = productSearch.trim().toLowerCase();

  const filteredProducts = products.filter((product) => {
    const matchesStock =
      stockFilter === "All" ||
      (stockFilter === "InStock" && product.stock > 0) ||
      (stockFilter === "LowStock" && product.stock > 0 && product.stock <= 3) ||
      (stockFilter === "OutOfStock" && product.stock === 0);

    const matchesActive =
      activeFilter === "All" ||
      (activeFilter === "Active" && product.is_active) ||
      (activeFilter === "Inactive" && !product.is_active);

    const matchesSearch =
      String(product.id).includes(normalizedProductSearch) ||
      product.name.toLowerCase().includes(normalizedProductSearch) ||
      (product.category || "").toLowerCase().includes(normalizedProductSearch);

    return matchesStock && matchesActive && matchesSearch;
  });

  const sortedProducts = [...filteredProducts].sort(
    (firstProduct, secondProduct) => {
      if (productSort === "price-asc") {
        return firstProduct.price - secondProduct.price;
      }

      if (productSort === "price-desc") {
        return secondProduct.price - firstProduct.price;
      }

      if (productSort === "stock-asc") {
        return firstProduct.stock - secondProduct.stock;
      }

      if (productSort === "stock-desc") {
        return secondProduct.stock - firstProduct.stock;
      }

      return firstProduct.name.localeCompare(secondProduct.name);
    },
  );

  const totalProductPages = Math.ceil(sortedProducts.length / productsPerPage);

  const productStartIndex = (currentProductPage - 1) * productsPerPage;

  const paginatedProducts = sortedProducts.slice(
    productStartIndex,
    productStartIndex + productsPerPage,
  );

  const firstVisibleProduct =
    sortedProducts.length === 0 ? 0 : productStartIndex + 1;

  const lastVisibleProduct = Math.min(
    productStartIndex + productsPerPage,
    sortedProducts.length,
  );

  const stockCounts = {
    All: products.length,
    InStock: products.filter((product) => product.stock > 0).length,
    LowStock: products.filter(
      (product) => product.stock > 0 && product.stock <= 3,
    ).length,
    OutOfStock: products.filter((product) => product.stock === 0).length,
  };

  const activeCounts = {
    All: products.length,
    Active: products.filter((product) => product.is_active).length,
    Inactive: products.filter((product) => !product.is_active).length,
  };

  return (
    <div className="admin-products">
      <h1>Manage Products</h1>

      <form onSubmit={handleSubmit}>
        <input
          name="name"
          placeholder="Product name"
          value={form.name}
          onChange={handleChange}
          required
        />

        <textarea
          name="description"
          placeholder="Description"
          value={form.description}
          onChange={handleChange}
        />

        <input
          name="price"
          type="number"
          min="0"
          step="0.01"
          placeholder="Price"
          value={form.price}
          onChange={handleChange}
          required
        />

        <input
          name="category"
          placeholder="Category"
          value={form.category}
          onChange={handleChange}
        />

        <input
          name="image"
          placeholder="Image URL"
          value={form.image}
          onChange={handleChange}
        />

        <input
          name="stock"
          type="number"
          min="0"
          step="1"
          placeholder="Stock"
          value={form.stock}
          onChange={handleChange}
          required
        />

        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Adding..." : "Add Product"}
        </button>
      </form>

      {message && <p>{message}</p>}
      {error && <p>{error}</p>}

      <h2>Current Products ({products.length})</h2>

      <input
        className="product-search"
        type="text"
        placeholder="Search by product ID, name, or category..."
        value={productSearch}
        onChange={(event) => {
          setProductSearch(event.target.value);
          setCurrentProductPage(1);
        }}
      />

      <div className="stock-filter">
        <label htmlFor="stock-filter">
          <strong>Filter by stock: </strong>
        </label>

        <select
          id="stock-filter"
          value={stockFilter}
          onChange={(event) => {
            setStockFilter(event.target.value);
            setCurrentProductPage(1);
          }}
        >
          <option value="All">All ({stockCounts.All})</option>
          <option value="InStock">In stock ({stockCounts.InStock})</option>
          <option value="LowStock">Low stock ({stockCounts.LowStock})</option>
          <option value="OutOfStock">
            Out of stock ({stockCounts.OutOfStock})
          </option>
        </select>
      </div>
      <div className="active-filter">
        <label htmlFor="active-filter">
          <strong>Filter by availability: </strong>
        </label>

        <select
          id="active-filter"
          value={activeFilter}
          onChange={(event) => {
            setActiveFilter(event.target.value);
            setCurrentProductPage(1);
          }}
        >
          <option value="All">All ({activeCounts.All})</option>
          <option value="Active">Active ({activeCounts.Active})</option>
          <option value="Inactive">Inactive ({activeCounts.Inactive})</option>
        </select>
      </div>

      <div className="product-sort">
        <label htmlFor="product-sort">
          <strong>Sort products: </strong>
        </label>

        <select
          id="product-sort"
          value={productSort}
          onChange={(event) => {
            setProductSort(event.target.value);
            setCurrentProductPage(1);
          }}
        >
          <option value="name-asc">Name A–Z</option>
          <option value="price-asc">Price: Low to high</option>
          <option value="price-desc">Price: High to low</option>
          <option value="stock-asc">Stock: Low to high</option>
          <option value="stock-desc">Stock: High to low</option>
        </select>
      </div>

      {(productSearch ||
        stockFilter !== "All" ||
        activeFilter !== "All" ||
        productSort !== "name-asc") && (
        <button
          className="clear-product-filters"
          type="button"
          onClick={() => {
            setProductSearch("");
            setStockFilter("All");
            setActiveFilter("All");
            setProductSort("name-asc");
            setCurrentProductPage(1);
          }}
        >
          Clear filters
        </button>
      )}

      {filteredProducts.length === 0 && (
        <p>No products match the selected stock filter.</p>
      )}

      {paginatedProducts.map((product) => (
        <div className="admin-product-item" key={product.id}>
          {editingId === product.id ? (
            <div className="edit-product-form">
              <input
                name="name"
                placeholder="Product name"
                value={editForm.name}
                onChange={handleEditChange}
              />

              <textarea
                name="description"
                placeholder="Description"
                value={editForm.description}
                onChange={handleEditChange}
              />

              <input
                name="price"
                type="number"
                min="0"
                step="0.01"
                placeholder="Price"
                value={editForm.price}
                onChange={handleEditChange}
              />

              <input
                name="category"
                placeholder="Category"
                value={editForm.category}
                onChange={handleEditChange}
              />

              <input
                name="image"
                placeholder="Image URL"
                value={editForm.image}
                onChange={handleEditChange}
              />

              <input
                name="stock"
                type="number"
                min="0"
                step="1"
                placeholder="Stock"
                value={editForm.stock}
                onChange={handleEditChange}
              />

              <div className="edit-actions">
                <button type="button" onClick={() => saveProduct(product.id)}>
                  Save
                </button>

                <button type="button" onClick={cancelEditing}>
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="product-row">
              <span>
                <strong>{product.name}</strong>
                {" — "}€{product.price.toFixed(2)}
                {" — "}Stock: {product.stock}
                {product.stock === 0 && (
                  <strong className="stock-out"> — Out of stock</strong>
                )}
                {product.stock > 0 && product.stock <= 3 && (
                  <strong className="stock-low"> — Low stock</strong>
                )}
                {" — "}
                <strong
                  className={
                    product.is_active ? "product-active" : "product-inactive"
                  }
                >
                  {product.is_active ? "Active" : "Inactive"}
                </strong>
              </span>

              <div className="product-actions">
                <button type="button" onClick={() => startEditing(product)}>
                  Edit
                </button>

                <button
                  type="button"
                  className={
                    product.is_active ? "deactivate-button" : "activate-button"
                  }
                  onClick={() => confirmProductStatusChange(product)}
                >
                  {product.is_active ? "Deactivate" : "Activate"}
                </button>
              </div>
            </div>
          )}
        </div>
      ))}
      {sortedProducts.length > 0 && (
        <p className="products-range">
          Showing {firstVisibleProduct}–{lastVisibleProduct} of{" "}
          {sortedProducts.length} products
        </p>
      )}
      {totalProductPages > 1 && (
        <div className="product-pagination">
          <button
            type="button"
            onClick={() => setCurrentProductPage((page) => page - 1)}
            disabled={currentProductPage === 1}
          >
            Previous
          </button>

          <span>
            Page {currentProductPage} of {totalProductPages}
          </span>

          <button
            type="button"
            onClick={() => setCurrentProductPage((page) => page + 1)}
            disabled={currentProductPage === totalProductPages}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}

export default AdminProducts;
