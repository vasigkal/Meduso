import { Link } from "react-router-dom";
import Footer from "../components/Footer";
import "./Policies.css";

function TermsOfUse() {
  return (
    <div className="page-with-footer">
      <main className="policy-page">
        <h1>Terms of Use</h1>
        <p>Last updated: XXXXXXXXXXXX</p>
        <p>These terms describe use of the Meduso website and purchases from our store.</p>

        <section>
          <h2>Store information</h2>
          <p>Business name: XXXXXXXXXXXX<br />Address: XXXXXXXXXXXX<br />Email: XXXXXXXXXXXX<br />Telephone: XXXXXXXXXXXX<br />Business registration and tax details: XXXXXXXXXXXX</p>
        </section>

        <section>
          <h2>Products and orders</h2>
          <p>Product descriptions and images are provided to help you choose. Colours may appear different depending on your screen. Please check your selection and contact details before placing an order. Order acceptance and confirmation process: XXXXXXXXXXXX.</p>
        </section>

        <section>
          <h2>Prices and payment</h2>
          <p>Prices are shown in euros. Information on applicable taxes, additional charges and accepted payment methods: XXXXXXXXXXXX. The total price and any applicable delivery charges should be provided before you place your order.</p>
        </section>

        <section>
          <h2>Delivery</h2>
          <p>Delivery areas and restrictions: XXXXXXXXXXXX. Delivery options, costs and estimated delivery times: XXXXXXXXXXXX. For questions about an order, contact XXXXXXXXXXXX.</p>
        </section>

        <section>
          <h2>Right of withdrawal</h2>
          <p>For online purchases, consumers generally have 14 days from receiving the goods to withdraw without giving a reason, subject to applicable legal exceptions. To withdraw, send a clear statement to XXXXXXXXXXXX before the period expires. You may use the model form below. Return address and return costs: XXXXXXXXXXXX.</p>
          <p>After you notify us of withdrawal, we reimburse the payments received, including standard delivery costs, within 14 days. We may withhold reimbursement until the goods are received back or you provide evidence of sending them, whichever is earlier. You must send the goods back within 14 days of notifying us of withdrawal. Applicable legal exceptions and any responsibility for diminished value apply.</p>
          <h3>Model withdrawal form</h3>
          <p>To: XXXXXXXXXXXX (name, postal address and email)<br />I hereby give notice that I withdraw from my contract for the sale of the following goods: XXXXXXXXXXXX<br />Ordered on / received on: XXXXXXXXXXXX<br />Consumer name and address: XXXXXXXXXXXX<br />Signature (only if sent on paper) and date: XXXXXXXXXXXX</p>
        </section>

        <section>
          <h2>Damaged or faulty items</h2>
          <p>If an item is faulty or does not match your order, contact us at XXXXXXXXXXXX with your order details. Your statutory rights and legal guarantee apply. Details of our complaints process: XXXXXXXXXXXX.</p>
        </section>

        <section>
          <h2>Website content and privacy</h2>
          <p>Website text, images and other content may be protected by intellectual property rights. For information about personal data, please read our <Link to="/privacy-policy" onClick={() => window.scrollTo(0, 0)}>Privacy Policy</Link>.</p>
        </section>

        <section>
          <h2>Applicable law and contact</h2>
          <p>Applicable law and complaint or dispute-resolution contact details: XXXXXXXXXXXX. Mandatory consumer protections applicable to you continue to apply. For questions about these terms, contact XXXXXXXXXXXX.</p>
        </section>
      </main>
      <Footer />
    </div>
  );
}

export default TermsOfUse;
