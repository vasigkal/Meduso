import { useLanguage } from "../language";
import { productImage } from "../productImage";
import { useEffect, useState } from "react";
import Link from "../components/SiteLink";
import "./Checkout.css";

const emptyAddress = { address: "", city: "", postalCode: "" };

function AddressFields({ address, onChange, autoComplete }) {
  const { t } = useLanguage();
  return (
    <>
      <label className="checkout-field-wide">{t("Street address")}<input name="address" autoComplete={autoComplete + " street-address"} value={address.address} onChange={onChange} required />
      </label>
      <label>{t("City")}<input name="city" autoComplete={autoComplete + " address-level2"} value={address.city} onChange={onChange} required />
      </label>
      <label>{t("Postal code")}<input name="postalCode" autoComplete={autoComplete + " postal-code"} value={address.postalCode} onChange={onChange} required />
      </label>
    </>
  );
}

function Checkout({ cart, clearCart, removeFromCart }) {
  const { t, productName } = useLanguage();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    postalCode: "",
  });

  const [message, setMessage] = useState("");
  const [orderId, setOrderId] = useState(null);
  const [messageType, setMessageType] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deliveryMethod, setDeliveryMethod] = useState("shipping");
  const [pickupLocation, setPickupLocation] = useState(null);
  const [billing, setBilling] = useState(emptyAddress);
  const needsBillingAddress = deliveryMethod === "pickup";

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/checkout-options", { signal: controller.signal })
      .then((response) => response.ok ? response.json() : null)
      .then((options) => setPickupLocation(options?.pickup_location ?? null))
      .catch(() => {});
    return () => controller.abort();
  }, []);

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
      delivery_method: deliveryMethod,
      billing_address: needsBillingAddress
        ? { address: billing.address, city: billing.city, postal_code: billing.postalCode }
        : null,
      items: cart.map((product) => ({
        product_id: product.id,
        quantity: product.quantity,
      })),
    };

    try {
      const response = await fetch("/api/orders", {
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

      setOrderId(data.order_id);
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
      <Link to="/cart" className="checkout-back">{t("← Back to cart")}</Link>
      <h1>{t("Checkout")}</h1>
      {cart.length === 0 && messageType !== "success" && <p>{t("Your cart is empty.")}</p>}
      {cart.length > 0 && (
        <div className="checkout-layout">
          <form onSubmit={handleSubmit}>
            <fieldset>
              <legend>{t("Delivery")}</legend>
              <div className="checkout-options">
                <label>
                  <input type="radio" name="deliveryMethod" checked={deliveryMethod === "shipping"} onChange={() => setDeliveryMethod("shipping")} />{t("Ship")}</label>
                <label>
                  <input type="radio" name="deliveryMethod" checked={deliveryMethod === "pickup"} onChange={() => setDeliveryMethod("pickup")} disabled={!pickupLocation} />{t("Pickup")}</label>
              </div>
            </fieldset>

            <fieldset className="checkout-pickup">
              <legend>{t("Pickup location")}</legend>
              {pickupLocation ? (
                <p><strong>{pickupLocation.name}</strong><br />{pickupLocation.address}, {pickupLocation.city} {pickupLocation.postal_code}</p>
              ) : (
                <p>{t("Pickup is currently unavailable.")}</p>
              )}
            </fieldset>

            <fieldset>
              <legend>{needsBillingAddress ? t("Billing address") : t("Delivery address")}</legend>
              <div className="checkout-fields checkout-billing-contact">
                <label className="checkout-field-wide">{t("Full name")}<input name="name" autoComplete="name" value={form.name} onChange={handleChange} required />
                </label>
                <label>{t("Email address")}<input name="email" type="email" autoComplete="email" value={form.email} onChange={handleChange} required />
                </label>
                <label>{t("Phone (optional)")}<input name="phone" type="tel" autoComplete="tel" value={form.phone} onChange={handleChange} />
                </label>
              </div>
              <div className="checkout-fields">
                {needsBillingAddress ? (
                  <AddressFields
                    address={billing}
                    onChange={(event) => {
                      const { name, value } = event.target;
                      setBilling((current) => ({ ...current, [name]: value }));
                    }}
                    autoComplete="billing"
                  />
                ) : (
                  <AddressFields address={form} onChange={handleChange} autoComplete="shipping" />
                )}
              </div>
            </fieldset>

            <section className="checkout-card-preview" aria-labelledby="checkout-payment-title">
              <h2 id="checkout-payment-title" className="checkout-subheading">{t("Payment")}</h2>
              <div className="checkout-card-preview-header">
                <strong>{t("Credit or debit card")}</strong>
                <span>{t("Preview only")}</span>
              </div>
              <div className="checkout-fields">
                <div className="checkout-card-placeholder checkout-field-wide">{t("Card number")}</div>
                <div className="checkout-card-placeholder">{t("MM / YY")}</div>
                <div className="checkout-card-placeholder">{t("Security code")}</div>
              </div>
            </section>

            <div className="checkout-submit">
              <p>{t("By placing your order, you agree to our")}{" "}
                <Link to="/terms-of-use" target="_blank" rel="noopener">{t("Terms of Use", "Όρους χρήσης")}</Link>.
                {" "}{t("See our")}{" "}
                <Link to="/privacy-policy" target="_blank" rel="noopener">{t("Privacy Policy")}</Link>{" "}
                {t("for how we use your data.")}
              </p>
              <button type="submit" disabled={isSubmitting}>
                {isSubmitting ? t("Placing Order...") : t("Order with obligation to pay")}
              </button>
            </div>
          </form>

          <aside className="order-summary" aria-labelledby="checkout-summary-title">
            <h2 id="checkout-summary-title">{t("Order summary")}</h2>
            <ul className="checkout-items">
              {cart.map((product) => (
                <li key={product.id}>
                  <img
                    src={productImage(product.image)}
                    alt=""
                    width="56"
                    height="56"
                    onError={(event) => {
                      const image = event.currentTarget;
                      if (!image.dataset.fallbackApplied) {
                        image.dataset.fallbackApplied = "true";
                        image.src = "/product-placeholder.svg";
                      }
                    }}
                  />
                  <div>
                    <strong>{productName(product)}</strong>
                    <small>{product.quantity} × €{product.price.toFixed(2)}</small>
                  </div>
                  <span>€{(product.price * product.quantity).toFixed(2)}</span>
                </li>
              ))}
            </ul>
            <div className="checkout-total">
              <span>{t("Total")}</span>
              <strong>€{total.toFixed(2)}</strong>
            </div>
          </aside>
        </div>
      )}

      {(message || messageType === "success") && (
        <div
          className={`checkout-message ${messageType}`}
          role={messageType === "error" ? "alert" : "status"}
        >
          {messageType === "success"
            ? t(`Order placed successfully! Order ID: ${orderId}`, `Η παραγγελία καταχωρίστηκε! Αριθμός παραγγελίας: ${orderId}`)
            : t(message)}
        </div>
      )}
    </div>
  );
}

export default Checkout;
