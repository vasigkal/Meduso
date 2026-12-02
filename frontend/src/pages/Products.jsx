import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import "./Products.css";

function Products({ addToCart, cart }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const searchQuery = searchParams.get("search") || "";
  const [products, setProducts] = useState([]);
  const category = searchParams.get("category") || "All";
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOption, setSortOption] = useState("default");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [inStockOnly, setInStockOnly] = useState(true);

  useEffect(() => {
    setSearchTerm(searchQuery);
  }, [searchQuery]);

  useEffect(() => {
    async function fetchProducts() {
      try {
        const response = await fetch("http://127.0.0.1:5000/api/products");

        if (!response.ok) {
          throw new Error("Could not load products.");
        }

        const data = await response.json();

        setProducts(data);
        setError("");
      } catch {
        setError("Could not load products. Please try again later.");
      } finally {
        setIsLoading(false);
      }
    }

    fetchProducts();
  }, []);

  const categories = [
    "All",
    ...new Set(
      products
        .map((product) => product.category)
        .filter((categoryName) => categoryName),
    ),
  ];
  function resetFilters() {
    setSearchTerm("");
    setSearchParams((currentParams) => {
      const nextParams = new URLSearchParams(currentParams);
      nextParams.delete("category");
      nextParams.delete("search");
      return nextParams;
    });
    setSortOption("default");
    setInStockOnly(false);
  }
  const normalizedSearch = searchTerm.trim().toLowerCase();
  const hasActiveFilters =
    searchTerm !== "" ||
    category !== "All" ||
    sortOption !== "default" ||
    inStockOnly;

  const filteredProducts = products.filter((product) => {
    const matchesCategory = category === "All" || product.category === category;

    const matchesSearch =
      product.name.toLowerCase().includes(normalizedSearch) ||
      (product.description || "").toLowerCase().includes(normalizedSearch) ||
      (product.category || "").toLowerCase().includes(normalizedSearch);

    const matchesStock = !inStockOnly || product.stock > 0;

    return matchesCategory && matchesSearch && matchesStock;
  });
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    switch (sortOption) {
      case "price-low":
        return a.price - b.price;
      case "price-high":
        return b.price - a.price;
      case "name-az":
        return a.name.localeCompare(b.name);
      case "name-za":
        return b.name.localeCompare(a.name);
      default:
        return 0;
    }
  });
  if (isLoading) {
    return (
      <div className="products-page">
        <h1>Creations</h1>
        <p>Loading products...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="products-page">
        <h1>Creations</h1>
        <p className="products-error">{error}</p>
      </div>
    );
  }

  function getCartQuantity(productId) {
    const cartProduct = cart.find((item) => item.id === productId);

    return cartProduct ? cartProduct.quantity : 0;
  }

  return (
    <div className="products-page">
      <h1>Creations</h1>
      <input
        className="product-customer-search"
        id="product-search"
        aria-label="Search products"
        type="text"
        placeholder="Search products..."
        value={searchTerm}
        onChange={(event) => setSearchTerm(event.target.value)}
      />
      {searchTerm && (
        <button
          className="clear-customer-search"
          type="button"
          onClick={() => setSearchTerm("")}
        >
          Clear Search
        </button>
      )}
      <div className="product-filter-controls">
        <label className="stock-filter">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(event) => setInStockOnly(event.target.checked)}
          />
          <span>In stock only</span>
        </label>
        <div className="product-sorting">
          <label htmlFor="sort-products">Sort by: </label>

          <select
            id="sort-products"
            value={sortOption}
            onChange={(event) => setSortOption(event.target.value)}
          >
            <option value="default">Default</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="name-az">Name: A–Z</option>
            <option value="name-za">Name: Z–A</option>
          </select>
        </div>
        {hasActiveFilters && (
          <button
            type="button"
            className="reset-product-filters"
            onClick={resetFilters}
          >
            Reset filters
          </button>
        )}
      </div>
      <div className="category-filters">
        {categories.map((categoryName) => (
          <button
            type="button"
            key={categoryName}
            className={category === categoryName ? "active-category" : ""}
            aria-pressed={category === categoryName}
              onClick={() => {
                setSearchParams((currentParams) => {
                  const nextParams = new URLSearchParams(currentParams);
                  if (categoryName === "All") {
                    nextParams.delete("category");
                  } else {
                    nextParams.set("category", categoryName);
                  }
                  return nextParams;
                });
              }}
          >
            {categoryName}
          </button>
        ))}
      </div>
      {filteredProducts.length === 0 && (
        <div className="no-products-message">
          <p>
            {products.length === 0
              ? "No products are available yet."
              : "No products match your filters."}
          </p>

          {hasActiveFilters && (
            <button
              type="button"
              className="reset-product-filters"
              onClick={resetFilters}
            >
              Reset filters
            </button>
          )}
        </div>
      )}
      <p className="product-results-count" aria-live="polite">
        Showing {filteredProducts.length} of {products.length} products
      </p>
      <div className="product-grid">
        {sortedProducts.map((product) => (
          <div className="product-card" key={product.id}>
            <Link to={`/products/${product.id}`}>
              <img
                src={product.image || "/product-placeholder.svg"}
                alt={product.name}
                onError={(event) => {
                  const image = event.currentTarget;

                  if (!image.dataset.fallbackApplied) {
                    image.dataset.fallbackApplied = "true";
                    image.src = "/product-placeholder.svg";
                  }
                }}
              />
              <h2>{product.name}</h2>
            </Link>

            <p>{product.description}</p>

            <span className="price">€{product.price.toFixed(2)}</span>
            {getCartQuantity(product.id) > 0 && (
              <p className="product-cart-quantity">
                In cart: <strong>{getCartQuantity(product.id)}</strong>
              </p>
            )}

            <button
              onClick={() => addToCart(product)}
              disabled={
                product.stock === 0 ||
                getCartQuantity(product.id) >= product.stock
              }
            >
              {product.stock === 0
                ? "Out of Stock"
                : getCartQuantity(product.id) >= product.stock
                  ? "Maximum Stock Reached"
                  : "Add to Cart"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Products;
