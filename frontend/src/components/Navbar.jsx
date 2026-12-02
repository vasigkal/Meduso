import { Link } from "react-router-dom";
import "./Navbar.css";

function Navbar({ cart, adminUsername, onAdminLogout }) {
  const cartCount = cart.reduce(
    (total, product) => total + product.quantity,
    0,
  );

  return (
    <nav className="navbar" aria-label="Main navigation">
      <Link to="/" className="navbar-brand" aria-label="Μεδουσώ — Home">
        <img src="/medusso-logo-anime.svg" alt="Μεδουσώ" />
      </Link>

      <div className="navbar-links">
        <Link to="/">Home</Link>
        <Link to="/products">Creations</Link>
      </div>

      <div className="navbar-admin">
        {adminUsername && (
          <>
            <Link to="/admin">Dashboard</Link>
            <Link to="/admin/products">Manage Products</Link>
            <Link to="/admin/orders">Orders</Link>

            <span>Admin: {adminUsername}</span>

            <button type="button" onClick={onAdminLogout}>
              Logout
            </button>
          </>
        )}

        <Link to="/cart" className="navbar-cart">
          Cart ({cartCount})
        </Link>
      </div>
    </nav>
  );
}

export default Navbar;
