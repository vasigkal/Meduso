import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import "./ProductDetails.css";

function ProductDetails({ addToCart, cart }) {
  const { id } = useParams();

  return (
    <ProductDetailsContent key={id} id={id} addToCart={addToCart} cart={cart} />
  );
}

function ProductDetailsContent({ id, addToCart, cart }) {
  const [product, setProduct] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function fetchProduct() {
      try {
        const response = await fetch(
          `http://127.0.0.1:5000/api/products/${id}`,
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
        <Link className="product-back-link" to="/products">
          ← Back to products
        </Link>
        <p
          className={error ? "product-details-error" : ""}
          role={error ? "alert" : "status"}
        >
          {error || "Loading product..."}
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
      <Link className="product-back-link" to="/products">
        ← Back to products
      </Link>

      <div className="product-details-layout">
        <div className="product-details-image">
          <img
            key={`${product.id}-${product.image}`}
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
        </div>

        <section className="product-details-info">
          {product.category && (
            <p className="product-details-category">{product.category}</p>
          )}

          <h1>{product.name}</h1>

          <p className="product-details-price">
            €{Number(product.price).toFixed(2)}
          </p>

          <p className="product-details-description">{product.description}</p>

          <p
            className={`product-details-stock ${
              outOfStock ? "is-unavailable" : "is-available"
            }`}
          >
            {outOfStock
              ? "Out of stock"
              : product.stock <= 3
                ? `Only ${product.stock} left`
                : "In stock"}
          </p>

          {quantityInCart > 0 && (
            <p className="product-details-cart" aria-live="polite">
              In your cart: <strong>{quantityInCart}</strong>
            </p>
          )}

          <button
            className="product-details-button"
            type="button"
            onClick={() => addToCart(product)}
            disabled={outOfStock || stockLimitReached}
          >
            {outOfStock
              ? "Out of Stock"
              : stockLimitReached
                ? "Maximum Stock Reached"
                : "Add to Cart"}
          </button>
        </section>
      </div>
    </main>
  );
}

export default ProductDetails;
