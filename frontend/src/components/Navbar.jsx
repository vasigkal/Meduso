import { useLanguage } from "../language";
import { NavLink, useLocation } from "react-router-dom";
import Link from "./SiteLink";
import { localeFromPath, localizedPath } from "../siteRoutes";
import "./Navbar.css";

function Navbar({ cart, isAdmin, adminUsername, onAdminLogout }) {
  const { language, setLanguage, t } = useLanguage();
  const { pathname, search, hash } = useLocation();
  const nextLanguage = language === "el" ? "en" : "el";
  const languageLabel = nextLanguage === "en" ? "English" : "Ελληνικά";
  const cartCount = cart.reduce(
    (total, product) => total + product.quantity,
    0,
  );

  return (
    <nav className={adminUsername ? "navbar navbar-signed-in" : "navbar"} aria-label={t("Main navigation")}>
      <Link to="/" className="navbar-brand" aria-label={t("Μεδουσώ — Home")}>
        <img src="/medusso-logo-anime.svg" alt="Μεδουσώ" />
      </Link>

      <div className="navbar-links">
        <Link to="/">{t("Home")}</Link>
        <Link to="/products">{t("Creations")}</Link>
        <Link to="/about">{t("About")}</Link>
      </div>

      <div className="navbar-admin">
        {adminUsername && (
          <>
            <NavLink className="navbar-admin-link" to="/admin" end>{t("Dashboard")}</NavLink>
            <NavLink className="navbar-admin-link" to="/admin/products">{t("Manage Products")}</NavLink>
            <NavLink className="navbar-admin-link" to="/admin/orders">{t("Orders")}</NavLink>

            <span>{t("Admin:")}{" "}{adminUsername}</span>

            <button type="button" onClick={onAdminLogout}>{t("Logout")}</button>
          </>
        )}

        <div className="navbar-shopping">
          {localeFromPath(pathname) ? (
            <Link className="navbar-language" lang={nextLanguage}
              to={localizedPath(pathname, nextLanguage) + search + hash}
              onClick={() => setLanguage(nextLanguage)}
            >
              {languageLabel}
            </Link>
          ) : (
            <button type="button" className="navbar-language" lang={nextLanguage} onClick={() => setLanguage(nextLanguage)}>
              {languageLabel}
            </button>
          )}
          {!isAdmin && (
            <Link to="/cart" className="navbar-cart">
              {t("Cart")} ({cartCount})
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
