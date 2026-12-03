import { useLanguage } from "../language";
import Link from "../components/SiteLink";
import Footer from "../components/Footer";
import "./Policies.css";

function Shipping() {
  const { t } = useLanguage();
  return (
    <div className="page-with-footer">
      <main className="policy-page">
        <h1>{t("Shipping")}</h1>
        <section>
          <h2>{t("Delivery")}</h2>
          <p>{t("Enter your delivery address at checkout to ship your order.")}</p>
          <dl>
            <dt>{t("Delivery areas")}</dt>
            <dd>XXX</dd>
            <dt>{t("Shipping cost")}</dt>
            <dd>XXX</dd>
            <dt>{t("Estimated delivery time")}</dt>
            <dd>XXX</dd>
            <dt>{t("Courier and tracking")}</dt>
            <dd>XXX</dd>
          </dl>
        </section>
        <section>
          <h2>{t("Store pickup")}</h2>
          <p>{t("Choose Pickup at checkout to collect your order from Meduso at Philippou 10, Veria 591 32.")}</p>
          <p>{t("Pickup hours: XXX")}</p>
        </section>
        <p>{t("Have a question about shipping or pickup?")}{" "}<Link to="/about#contact">{t("Contact us")}</Link>.</p>
      </main>
      <Footer />
    </div>
  );
}

export default Shipping;
