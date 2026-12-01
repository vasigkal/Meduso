import { useState } from "react";
import "./Checkout.css";

function Checkout({ cart, clearCart, removeFromCart }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    postalCode: "",
  });

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const total = cart.reduce(
    (sum, product) => sum + product.price * product.quantity,
    0,
  );

  function handleChange(event) {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (cart.length === 0) {
      setMessage("Your cart is empty.");
      setMessageType("error");
      return;
    }

    setIsSubmitting(true);
    setMessage("");

    const orderData = {
      name: form.name,
      email: form.email,
      phone: form.phone,
      address: form.address,
      city: form.city,
      postal_code: form.postalCode,
      items: cart.map((product) => ({
        product_id: product.id,
        quantity: product.quantity,
      })),
    };

    try {
      const response = await fetch("http://localhost:5000/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(orderData),
      });

      const data = await response.json();

      if (!response.ok) {
        if (data.unavailable_product_id) {
          removeFromCart(data.unavailable_product_id);
        }

        throw new Error(data.error || "Could not create order.");
      }

      setMessage(`Order placed successfully! Order ID: ${data.order_id}`);
      setMessageType("success");
      clearCart();
      setForm({
        name: "",
        email: "",
        phone: "",
        address: "",
        city: "",
        postalCode: "",
      });
    } catch (error) {
      setMessageType("error");
      setMessage(error.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="checkout">
      <h1>Checkout</h1>
      {cart.length === 0 && <p>Your cart is empty.</p>}
      {cart.length > 0 && (
        <>
          <div className="order-summary">
            <h2>Order Summary</h2>

            {cart.map((product) => (
              <p key={product.id}>
                {product.name} × {product.quantity} — €
                {(product.price * product.quantity).toFixed(2)}
              </p>
            ))}

            <h3>Total: €{total.toFixed(2)}</h3>
          </div>

          <form onSubmit={handleSubmit}>
            <label htmlFor="checkout-name">Full name</label>
            <input
              id="checkout-name"
              name="name"
              autoComplete="name"
              value={form.name}
              onChange={handleChange}
              required
            />

            <label htmlFor="checkout-email">Email</label>
            <input
              id="checkout-email"
              name="email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={handleChange}
              required
            />

            <label htmlFor="checkout-phone">Phone (optional)</label>
            <input
              id="checkout-phone"
              name="phone"
              type="tel"
              autoComplete="tel"
              value={form.phone}
              onChange={handleChange}
            />

            <label htmlFor="checkout-address">Address</label>
            <input
              id="checkout-address"
              name="address"
              autoComplete="street-address"
              value={form.address}
              onChange={handleChange}
              required
            />

            <label htmlFor="checkout-city">City</label>
            <input
              id="checkout-city"
              name="city"
              autoComplete="address-level2"
              value={form.city}
              onChange={handleChange}
              required
            />

            <label htmlFor="checkout-postal-code">Postal code</label>
            <input
              id="checkout-postal-code"
              name="postalCode"
              autoComplete="postal-code"
              value={form.postalCode}
              onChange={handleChange}
              required
            />

            <button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Placing Order..." : "Place Order"}
            </button>
          </form>
        </>
      )}

      {message && (
        <div
          className={`checkout-message ${messageType}`}
          role={messageType === "error" ? "alert" : "status"}
        >
          {message}
        </div>
      )}
    </div>
  );
}

export default Checkout;
