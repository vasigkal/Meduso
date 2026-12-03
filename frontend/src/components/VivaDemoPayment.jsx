import { useLanguage } from "../language";
import { useEffect, useState } from "react";

const demoUrl = "/api/admin/viva-demo";
const orderKey = "medusoVivaDemoOrder";

function VivaDemoPayment({ adminToken }) {
  const { t } = useLanguage();
  const [enabled, setEnabled] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const headers = { Authorization: `Bearer ${adminToken}` };
    const orderCode = sessionStorage.getItem(orderKey);
    const params = new URLSearchParams(window.location.search);
    const transactionId = params.get("t");

    async function checkDemo() {
      try {
        const response = await fetch(demoUrl, { headers, signal: controller.signal });
        if (!response.ok || !(await response.json()).enabled) return;
        setEnabled(true);
        if (!orderCode || (!transactionId && params.get("s") !== orderCode)) return;
        if (!transactionId) {
          setMessage("Η δοκιμαστική πληρωμή δεν ολοκληρώθηκε.");
          sessionStorage.removeItem(orderKey);
          return;
        }

        const result = await fetch(`${demoUrl}/verify`, {
          method: "POST",
          headers: { ...headers, "Content-Type": "application/json" },
          body: JSON.stringify({ order_code: orderCode, transaction_id: transactionId }),
          signal: controller.signal,
        });
        const data = await result.json();
        if (!result.ok) throw new Error(data.error);
        setMessage(data.verified
          ? "Η δοκιμαστική πληρωμή επιβεβαιώθηκε."
          : "Η Viva δεν επιβεβαίωσε τη δοκιμαστική πληρωμή.");
        sessionStorage.removeItem(orderKey);
      } catch {
        if (!controller.signal.aborted && orderCode && transactionId) {
          setMessage("Δεν ήταν δυνατή η επαλήθευση. Δοκίμασε ανανέωση.");
        }
      }
    }

    checkDemo();
    return () => controller.abort();
  }, [adminToken]);

  async function startDemo() {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch(demoUrl, {
        method: "POST",
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (!response.ok) throw new Error("Viva demo request failed");
      const data = await response.json();
      sessionStorage.setItem(orderKey, data.order_code);
      window.location.assign(data.checkout_url);
    } catch {
      setMessage("Δεν ήταν δυνατή η έναρξη της δοκιμαστικής πληρωμής.");
      setBusy(false);
    }
  }

  if (!enabled) return null;

  return (
    <section className="recent-orders" aria-labelledby="viva-demo-title">
      <h2 id="viva-demo-title">Viva Smart Checkout</h2>
      <p className="dashboard-note">{t("Δοκιμή πληρωμής 1,00 € στο sandbox.")}</p>
      <button type="button" onClick={startDemo} disabled={busy}>
        {busy ? "Άνοιγμα Viva…" : "Δοκιμή πληρωμής"}
      </button>
      {message && <p role="status">{t(message)}</p>}
    </section>
  );
}

export default VivaDemoPayment;
