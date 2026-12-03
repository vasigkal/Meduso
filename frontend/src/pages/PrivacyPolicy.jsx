import { useLanguage } from "../language";
import Footer from "../components/Footer";
import "./Policies.css";

function PrivacyPolicy() {
  const { t } = useLanguage();
  return (
    <div className="page-with-footer">
      <main className="policy-page">
        <h1>{t("Privacy Policy")}</h1>
        <p>{t("Last updated: XXXXXXXXXXXX")}</p>
        <p>{t("This policy explains how Meduso uses personal information when you visit the website, place an order or contact us.")}</p>

        <section>
          <h2>{t("Who is responsible for your information")}</h2>
          <p>{t("Data controller: XXXXXXXXXXXX")}<br />{t("Address: XXXXXXXXXXXX")}<br />{t("Email: XXXXXXXXXXXX")}<br />{t("Telephone: XXXXXXXXXXXX")}</p>
        </section>

        <section>
          <h2>{t("Information we collect")}</h2>
          <p>{t("When you place an order, we collect your name, email address, delivery address, city, postal code, order details and, if provided, your phone number. We also receive information you choose to send us when you contact us. Technical information associated with website requests may include your IP address and browser details.")}</p>
        </section>

        <section>
          <h2>{t("How and why we use your information")}</h2>
          <p>{t("We use order and contact details to process and deliver purchases and respond to requests. The legal basis is performance of a contract or steps taken at your request before entering a contract. We also process information to meet applicable legal obligations, including accounting and tax requirements. Where we rely on legitimate interests, those interests and the processing concerned are: XXXXXXXXXXXX. Where processing relies on consent, you may withdraw it at any time without affecting earlier processing.")}</p>
        </section>

        <section>
          <h2>{t("Who receives your information")}</h2>
          <p>{t("Information may be shared as needed with service providers that support the store and delivery of your order, and with authorities where legally required. Our providers and their roles: XXXXXXXXXXXX. International transfers and the safeguards used, where applicable: XXXXXXXXXXXX.")}</p>
        </section>

        <section>
          <h2>{t("How long we keep information")}</h2>
          <p>{t("We keep personal information for the period needed for its purpose and applicable legal obligations. Order and accounting record retention: XXXXXXXXXXXX. Enquiry and technical record retention: XXXXXXXXXXXX.")}</p>
        </section>

        <section>
          <h2>{t("Your rights")}</h2>
          <p>{t("Depending on the circumstances, you may request access to, correction or deletion of your data, restriction of processing, or a copy in a portable format. You may also object to processing based on legitimate interests and withdraw consent where consent is the basis. Contact us at XXXXXXXXXXXX to exercise your rights. You may lodge a complaint with the Hellenic Data Protection Authority or another competent supervisory authority.")}</p>
        </section>

        <section>
          <h2>{t("Cookies and browser storage")}</h2>
          <p>{t("The website uses browser local storage to keep your shopping cart on your device. Details of any additional cookies, storage or analytics technologies and their purposes: XXXXXXXXXXXX. You can manage stored website data through your browser settings.")}</p>
        </section>

        <section>
          <h2>{t("Changes and contact")}</h2>
          <p>{t("We may update this policy as our practices or legal obligations change. The latest version will appear on this page. For privacy questions, contact XXXXXXXXXXXX.")}</p>
        </section>
      </main>
      <Footer />
    </div>
  );
}

export default PrivacyPolicy;
