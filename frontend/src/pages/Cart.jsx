import { useLanguage } from "../language";
import { productImage } from "../productImage";
import Link from "../components/SiteLink";
import "./Cart.css";

function Cart({ cart, increaseQuantity, decreaseQuantity, removeFromCart }) {
  const { t, productName } = useLanguage();
  const total = cart.reduce(
    (sum, product) => sum + product.price * product.quantity,
    0,
  );
  const itemCount = cart.reduce((count, product) => count + product.quantity, 0);

  return (
    <div className="cart-page">
      <h1>{t("Your Cart")}</h1>

      {cart.length === 0 ? (
        <p>{t("Your cart is empty.")}</p>
      ) : (
        <div className="cart-layout">
          <div className="cart-items">
            {cart.map((product) => (
              <div className="cart-item" key={product.id}>
                <img
                  key={product.image}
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

                <div>
                  <h2>{productName(product)}</h2>
                  <p>€{product.price.toFixed(2)}</p>

                  <div className="cart-item-actions">
                    <div className="quantity">
                      <button aria-label={t(`Decrease quantity of ${productName(product)}`, `Μείωση ποσότητας για ${productName(product)}`)} onClick={() => decreaseQuantity(product.id)}>
                        −
                      </button>

                      <span>{product.quantity}</span>

                      <button
                        aria-label={t(`Increase quantity of ${productName(product)}`, `Αύξηση ποσότητας για ${productName(product)}`)}
                        onClick={() => increaseQuantity(product.id)}
                        disabled={product.quantity >= product.stock}
                      >
                        +
                      </button>
                    </div>
                    <button
                      className="remove-button"
                      onClick={() => removeFromCart(product.id)}
                    >{t("Remove")}</button>
                  </div>

                  {product.quantity >= product.stock && (
                    <p className="stock-limit">{t("You’ve got all we have of this one!")}</p>
                  )}

                </div>
              </div>
            ))}

          </div>
          <aside className="cart-summary" aria-labelledby="cart-summary-title">
            <h2 id="cart-summary-title">{t("Order summary")}</h2>
            <p>{t(`${itemCount} ${itemCount === 1 ? "item" : "items"} in your cart`, `${itemCount} ${itemCount === 1 ? "προϊόν" : "προϊόντα"} στο καλάθι σου`)}</p>
            <div className="cart-total">
              <span>{t("Total")}</span>
              <strong>€{total.toFixed(2)}</strong>
            </div>
            <Link to="/checkout" className="checkout-link">{t("Proceed to Checkout")}</Link>
          </aside>
        </div>
      )}
      <Link to="/products" className="cart-continue-link">
        <span aria-hidden="true">◀</span>{" "}
        <span className="cart-continue-label">{t("Continue shopping")}</span>
      </Link>
    </div>
  );
}

export default Cart;
