import { useLanguage } from "../language";
import { productImage } from "../productImage";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import Link from "../components/SiteLink";
import "./ProductDetails.css";

function ProductDetails({ addToCart, cart, isAdmin }) {
  const { id } = useParams();

  return (
    <ProductDetailsContent key={id} id={id} addToCart={addToCart} cart={cart} isAdmin={isAdmin} />
  );
}

function ProductDetailsContent({ id, addToCart, cart, isAdmin }) {
  const { t, categoryName: localizedCategory, productName, productDescription } = useLanguage();
  const [product, setProduct] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function fetchProduct() {
      try {
        const response = await fetch(
          `/api/products/${id}`,
          { signal: controller.signal },
        );

        if (!response.ok) {
          throw new Error(
            response.status === 404
              ? "Product not found"
              : "Could not load product",
          );
        }

        const data = await response.json();

        if (!controller.signal.aborted) {
          setProduct(data);
        }
      } catch (error) {
        if (controller.signal.aborted) return;

        setError(
          error.message === "Product not found"
            ? "This product is no longer available."
            : "Could not load this product. Please try again later.",
        );
      }
    }

    fetchProduct();

    return () => controller.abort();
  }, [id]);

  if (error || !product) {
    return (
      <main className="product-details-page">
        <Link className="product-back-link" to="/products">{t("← Back to products")}</Link>
        <p
          className={error ? "product-details-error" : ""}
          role={error ? "alert" : "status"}
        >
          {t(error || "Loading product...")}
        </p>
      </main>
    );
  }

  const cartProduct = cart.find(
    (item) => String(item.id) === String(product.id),
  );
  const quantityInCart = cartProduct ? cartProduct.quantity : 0;
  const outOfStock = product.stock <= 0;
  const stockLimitReached = quantityInCart >= product.stock;

  return (
    <main className="product-details-page">
      <Link className="product-back-link" to="/products">{t("← Back to products")}</Link>

      <div className="product-details-layout">
        <div className="product-details-image">
          <img
            key={`${product.id}-${product.image}`}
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
        </div>

        <section className="product-details-info">
          {product.category && (
            <p className="product-details-category">{localizedCategory(product.category)}</p>
          )}

          <h1>{productName(product)}</h1>

          <p className="product-details-price">
            €{Number(product.price).toFixed(2)}
          </p>

          <p className="product-details-description">{productDescription(product)}</p>

          {!isAdmin && quantityInCart > 0 && (
            <p className="product-details-cart" aria-live="polite">{t("In your cart:")}{" "}<strong>{quantityInCart}</strong>
            </p>
          )}

          <button
            className="product-details-button"
            type="button"
            onClick={() => addToCart(product)}
            disabled={isAdmin || outOfStock || stockLimitReached}
          >
            {isAdmin ? "Admin mode" : outOfStock
              ? t("Out of Stock")
              : stockLimitReached
                ? t("Maximum Stock Reached")
                : t("Add to Cart")}
          </button>
        </section>
      </div>
    </main>
  );
}

export default ProductDetails;
