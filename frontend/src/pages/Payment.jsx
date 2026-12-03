import { useLanguage } from "../language";
import Link from "../components/SiteLink";
import Footer from "../components/Footer";
import "./Policies.css";

function Payment() {
  const { t } = useLanguage();
  return (
    <div className="page-with-footer">
      <main className="policy-page">
        <h1>{t("Payment")}</h1>
        <section>
          <h2>{t("Payment methods")}</h2>
          <p>{t("Accepted payment methods: XXX")}</p>
        </section>
        <section>
          <h2>{t("Online card payments")}</h2>
          <p>{t("Online card payments are currently unavailable.")}</p>
        </section>
        <p>{t("Have a question about payment?")}{" "}<Link to="/about#contact">{t("Contact us")}</Link>.</p>
      </main>
      <Footer />
    </div>
  );
}

export default Payment;
