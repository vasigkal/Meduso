import { Link } from "react-router-dom";
import "./Footer.css";

function Footer() {
  return (
    <footer className="home-footer">
      <div>
        <h2>Explore</h2>
        <Link to="/products?category=Mugs">Mugs</Link>
        <Link to="/products?category=Scrunchies">Scrunchies</Link>
        <Link to="/products?category=Bags">Bags</Link>
        <Link to="/products?category=Earrings">Earrings</Link>
      </div>
      <div>
        <h2>About</h2>
        <span>About us</span>
        <span>Contact</span>
      </div>
      <div>
        <h2>FAQ</h2>
        <span>Payment</span>
        <span>Shipping</span>
      </div>
      <div>
        <h2>Information</h2>
        <Link to="/privacy-policy" onClick={() => window.scrollTo(0, 0)}>Privacy policy</Link>
        <Link to="/terms-of-use" onClick={() => window.scrollTo(0, 0)}>Terms of use</Link>
      </div>
    </footer>
  );
}

export default Footer;
