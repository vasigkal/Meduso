import { useLanguage } from "../language";
import { productImage } from "../productImage";
import { useContext, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Link from "../components/SiteLink";
import "./Products.css";
import { StoreContentContext } from "../storeContent";

function Products({ addToCart, cart, isAdmin }) {
  const { t, categoryName: localizedCategory, language, productName, productDescription } = useLanguage();
  const { categories: storeCategories } = useContext(StoreContentContext);
  const [searchParams, setSearchParams] = useSearchParams();
  const searchTerm = searchParams.get("search") || "";
  const [products, setProducts] = useState([]);
  const category = searchParams.get("category") || "All";
  const [sortOption, setSortOption] = useState("default");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [inStockOnly, setInStockOnly] = useState(true);

  function setSearchTerm(value) {
    setSearchParams((current) => {
      const next = new URLSearchParams(current);
      if (value) next.set("search", value);
      else next.delete("search");
      return next;
    }, { replace: true });
  }

  useEffect(() => {
    async function fetchProducts() {
      try {
        const response = await fetch("/api/products");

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

  const categories = ["All", ...storeCategories.filter((name) => name !== "All")];
  function resetFilters() {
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
      productName(product).toLowerCase().includes(normalizedSearch) ||
      (productDescription(product) || "").toLowerCase().includes(normalizedSearch) ||
      localizedCategory(product.category || "").toLowerCase().includes(normalizedSearch);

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
        return productName(a).localeCompare(productName(b), language);
      case "name-za":
        return productName(b).localeCompare(productName(a), language);
      default:
        return 0;
    }
  });
  if (isLoading) {
    return (
      <div className="products-page">
        <h1>{t("Creations")}</h1>
        <p>{t("Loading products...")}</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="products-page">
        <h1>{t("Creations")}</h1>
        <p className="products-error">{t(error)}</p>
      </div>
    );
  }

  function getCartQuantity(productId) {
    const cartProduct = cart.find((item) => item.id === productId);

    return cartProduct ? cartProduct.quantity : 0;
  }

  return (
    <div className="products-page">
      <h1>{t("Creations")}</h1>
      <input
        className="product-customer-search"
        id="product-search"
        aria-label={t("Search products")}
        type="text"
        placeholder={t("Search products...")}
        value={searchTerm}
        onChange={(event) => setSearchTerm(event.target.value)}
      />
      {searchTerm && (
        <button
          className="clear-customer-search"
          type="button"
          onClick={() => setSearchTerm("")}
        >{t("Clear Search")}</button>
      )}
      <div className="product-filter-controls">
        <label className="stock-filter">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(event) => setInStockOnly(event.target.checked)}
          />
          <span>{t("In stock only")}</span>
        </label>
        <div className="product-sorting">
          <label htmlFor="sort-products">{t("Sort by:")}{" "}</label>

          <select
            id="sort-products"
            value={sortOption}
            onChange={(event) => setSortOption(event.target.value)}
          >
            <option value="default">{t("Default")}</option>
            <option value="price-low">{t("Price: Low to High")}</option>
            <option value="price-high">{t("Price: High to Low")}</option>
            <option value="name-az">{t("Name: A–Z")}</option>
            <option value="name-za">{t("Name: Z–A")}</option>
          </select>
        </div>
        {hasActiveFilters && (
          <button
            type="button"
            className="reset-product-filters"
            onClick={resetFilters}
          >{t("Reset filters")}</button>
        )}
      </div>
      <div className="category-filters">
        {categories.map((categoryName) => (
          <button
            type="button"
            key={localizedCategory(categoryName)}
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
            {localizedCategory(categoryName)}
          </button>
        ))}
      </div>
      {filteredProducts.length === 0 && (
        <div className="no-products-message">
          <p>
            {products.length === 0
              ? t("No products are available yet.")
              : t("No products match your filters.")}
          </p>

          {hasActiveFilters && (
            <button
              type="button"
              className="reset-product-filters"
              onClick={resetFilters}
            >{t("Reset filters")}</button>
          )}
        </div>
      )}
      <p className="product-results-count" aria-live="polite">
        {t(`Showing ${filteredProducts.length} of ${products.length} products`, `Εμφανίζονται ${filteredProducts.length} από ${products.length} προϊόντα`)}
      </p>
      <div className="product-grid">
        {sortedProducts.map((product) => (
          <div className="product-card" key={product.id}>
            <Link to={`/products/${product.id}`}>
              <img
                src={productImage(product.image)}
                alt={productName(product)}
                onError={(event) => {
                  const image = event.currentTarget;

                  if (!image.dataset.fallbackApplied) {
                    image.dataset.fallbackApplied = "true";
                    image.src = "/product-placeholder.svg";
                  }
                }}
              />
              <h2>{productName(product)}</h2>
            </Link>

            <p>{productDescription(product)}</p>

            <span className="price">€{product.price.toFixed(2)}</span>
            {!isAdmin && getCartQuantity(product.id) > 0 && (
              <p className="product-cart-quantity">{t("In cart:")}{" "}<strong>{getCartQuantity(product.id)}</strong>
              </p>
            )}

            <button
              onClick={() => addToCart(product)}
              disabled={
                isAdmin || product.stock === 0 ||
                getCartQuantity(product.id) >= product.stock
              }
            >
              {isAdmin ? "Admin mode" : product.stock === 0
                ? t("Out of Stock")
                : getCartQuantity(product.id) >= product.stock
                  ? t("Maximum Stock Reached")
                  : t("Add to Cart")}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Products;
