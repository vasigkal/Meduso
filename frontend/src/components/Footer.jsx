import { useLanguage } from "../language";
import { useContext } from "react";
import Link from "./SiteLink";
import { StoreContentContext } from "../storeContent";
import "./Footer.css";

function Footer() {
  const { t, categoryName: localizedCategory } = useLanguage();
  const { categories } = useContext(StoreContentContext);

  return (
    <footer className="home-footer">
      <div>
        <h2>{t("Explore")}</h2>
        {categories.map((category) => (
          <Link key={category} to={`/products?category=${encodeURIComponent(category)}`}>
            {localizedCategory(category)}
          </Link>
        ))}
      </div>
      <div>
        <h2>{t("About")}</h2>
        <Link to="/about">{t("About us")}</Link>
        <Link to="/about#contact">{t("Contact")}</Link>
      </div>
      <div>
        <h2>{t("FAQ")}</h2>
        <Link to="/payment" onClick={() => window.scrollTo(0, 0)}>{t("Payment")}</Link>
        <Link to="/shipping" onClick={() => window.scrollTo(0, 0)}>{t("Shipping")}</Link>
      </div>
      <div>
        <h2>{t("Information")}</h2>
        <Link to="/privacy-policy" onClick={() => window.scrollTo(0, 0)}>{t("Privacy policy")}</Link>
        <Link to="/terms-of-use" onClick={() => window.scrollTo(0, 0)}>{t("Terms of use")}</Link>
      </div>
    </footer>
  );
}

export default Footer;
