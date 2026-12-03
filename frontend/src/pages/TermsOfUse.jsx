import { useLanguage } from "../language";
import Link from "../components/SiteLink";
import Footer from "../components/Footer";
import "./Policies.css";

function TermsOfUse() {
  const { t } = useLanguage();
  return (
    <div className="page-with-footer">
      <main className="policy-page">
        <h1>{t("Terms of Use")}</h1>
        <p>{t("Last updated: XXXXXXXXXXXX")}</p>
        <p>{t("These terms describe use of the Meduso website and purchases from our store.")}</p>

        <section>
          <h2>{t("Store information")}</h2>
          <p>{t("Business name: XXXXXXXXXXXX")}<br />{t("Address: XXXXXXXXXXXX")}<br />{t("Email: XXXXXXXXXXXX")}<br />{t("Telephone: XXXXXXXXXXXX")}<br />{t("Business registration and tax details: XXXXXXXXXXXX")}</p>
        </section>

        <section>
          <h2>{t("Products and orders")}</h2>
          <p>{t("Product descriptions and images are provided to help you choose. Colours may appear different depending on your screen. Please check your selection and contact details before placing an order. Order acceptance and confirmation process: XXXXXXXXXXXX.")}</p>
        </section>

        <section>
          <h2>{t("Prices and payment")}</h2>
          <p>{t("Prices are shown in euros. Information on applicable taxes, additional charges and accepted payment methods: XXXXXXXXXXXX. The total price and any applicable delivery charges should be provided before you place your order.")}</p>
        </section>

        <section>
          <h2>{t("Delivery")}</h2>
          <p>{t("Delivery areas and restrictions: XXXXXXXXXXXX. Delivery options, costs and estimated delivery times: XXXXXXXXXXXX. For questions about an order, contact XXXXXXXXXXXX.")}</p>
        </section>

        <section>
          <h2>{t("Right of withdrawal")}</h2>
          <p>{t("For online purchases, consumers generally have 14 days from receiving the goods to withdraw without giving a reason, subject to applicable legal exceptions. To withdraw, send a clear statement to XXXXXXXXXXXX before the period expires. You may use the model form below. Return address and return costs: XXXXXXXXXXXX.")}</p>
          <p>{t("After you notify us of withdrawal, we reimburse the payments received, including standard delivery costs, within 14 days. We may withhold reimbursement until the goods are received back or you provide evidence of sending them, whichever is earlier. You must send the goods back within 14 days of notifying us of withdrawal. Applicable legal exceptions and any responsibility for diminished value apply.")}</p>
          <h3>{t("Model withdrawal form")}</h3>
          <p>{t("To: XXXXXXXXXXXX (name, postal address and email)")}<br />{t("I hereby give notice that I withdraw from my contract for the sale of the following goods: XXXXXXXXXXXX")}<br />{t("Ordered on / received on: XXXXXXXXXXXX")}<br />{t("Consumer name and address: XXXXXXXXXXXX")}<br />{t("Signature (only if sent on paper) and date: XXXXXXXXXXXX")}</p>
        </section>

        <section>
          <h2>{t("Damaged or faulty items")}</h2>
          <p>{t("If an item is faulty or does not match your order, contact us at XXXXXXXXXXXX with your order details. Your statutory rights and legal guarantee apply. Details of our complaints process: XXXXXXXXXXXX.")}</p>
        </section>

        <section>
          <h2>{t("Website content and privacy")}</h2>
          <p>{t("Website text, images and other content may be protected by intellectual property rights. For information about personal data, please read our")}{" "}<Link to="/privacy-policy" onClick={() => window.scrollTo(0, 0)}>{t("Privacy Policy")}</Link>.</p>
        </section>

        <section>
          <h2>{t("Applicable law and contact")}</h2>
          <p>{t("Applicable law and complaint or dispute-resolution contact details: XXXXXXXXXXXX. Mandatory consumer protections applicable to you continue to apply. For questions about these terms, contact XXXXXXXXXXXX.")}</p>
        </section>
      </main>
      <Footer />
    </div>
  );
}

export default TermsOfUse;
