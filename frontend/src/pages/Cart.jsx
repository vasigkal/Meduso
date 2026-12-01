import { Link } from "react-router-dom";
import "./Cart.css";

function Cart({ cart, increaseQuantity, decreaseQuantity, removeFromCart }) {
  const total = cart.reduce(
    (sum, product) => sum + product.price * product.quantity,
    0,
  );

  return (
    <div className="cart-page">
      <h1>Your Cart</h1>

      {cart.length === 0 ? (
        <p>Your cart is empty.</p>
      ) : (
        <>
          {cart.map((product) => (
            <div className="cart-item" key={product.id}>
              <img
                key={product.image}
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

              <div>
                <h2>{product.name}</h2>
                <p>€{product.price.toFixed(2)}</p>

                <div className="quantity">
                  <button onClick={() => decreaseQuantity(product.id)}>
                    −
                  </button>

                  <span>{product.quantity}</span>

                  <button
                    onClick={() => increaseQuantity(product.id)}
                    disabled={product.quantity >= product.stock}
                  >
                    +
                  </button>
                </div>

                {product.quantity >= product.stock && (
                  <p className="stock-limit">
                    Maximum available stock reached.
                  </p>
                )}

                <button
                  className="remove-button"
                  onClick={() => removeFromCart(product.id)}
                >
                  Remove
                </button>
              </div>
            </div>
          ))}

          <h2 className="cart-total">Total: €{total.toFixed(2)}</h2>
          <Link to="/checkout" className="checkout-link">
            Proceed to Checkout
          </Link>
        </>
      )}
    </div>
  );
}

export default Cart;
