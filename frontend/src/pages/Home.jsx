import { Link } from "react-router-dom";
import "./Home.css";

function Home() {
  return (
    <main className="home">
      <section className="home-hero">
        <div className="home-hero-images" aria-hidden="true">
          <img
            className="home-hero-bag"
            src="/hero/paint-face-bag.png"
            alt=""
          />
          <img
            className="home-hero-mug"
            src="/hero/mug-purple-cyan.png"
            alt=""
          />
          <img
            className="home-hero-cushions"
            src="/hero/wall-pillows-blue-red.png"
            alt=""
          />
          <img
            className="home-hero-scrunchie"
            src="/hero/scrunchie-red-cyan.png"
            alt=""
          />
          <img
            className="home-hero-pouch"
            src="/hero/yellow-orange-bag.png"
            alt=""
          />
          <img
            className="home-hero-pouch"
            src="/hero/yellow-orange-bag.png"
            alt=""
          />
          <img
            className="home-hero-pouch"
            src="/hero/yellow-orange-bag.png"
            alt=""
          />
          <img
            className="home-hero-earrings-blue"
            src="/hero/blue-earrings.png"
            alt=""
          />
          <img
            className="home-hero-earrings-yellow"
            src="/hero/yellow-pyramid-earrings.png"
            alt=""
          />
          <img
            className="home-hero-green-pouch"
            src="/hero/green-bag-pouch.png"
            alt=""
          />
        </div>
        <div className="home-hero-content">
          <p className="home-description">
            Explore our products and find something that speaks to{" "}
            <strong className="home-accent">you</strong>.
          </p>

          <Link to="/products" className="home-button">
            Explore products
          </Link>
        </div>
      </section>
      <div className="home-features">
        <div className="home-feature home-feature-vaso">
          <img
            className="home-vaso-portrait"
            src="/home/Vaso.png"
            alt="Vaso wearing a colorful skirt"
          />
          <p className="home-vaso-intro">
            Hi, I’m Vaso! I love bold colors, playful details and a good celebration.
            Life is more beautiful when we share laughter, dance and a little joy.
            That same spirit finds its way into every creation I make.
          </p>
          <button className="home-vaso-about" type="button" disabled>
            About us
          </button>
        </div>
        <div className="home-feature home-feature-sewing">
          <img
            className="home-sewing-image"
            src="/home/Sewing.png"
            alt="Yellow knitted top and patterned skirt"
          />
          <div className="home-sewing-info">
            <h2>Sewing workshops</h2>
            <p>Join Vaso for a sewing workshop.</p>
            <p>Wednesday at 6:00 pm<br />Saturday at 11:00 am</p>
            <p>Lessons start September 30.</p>
          </div>
          <button className="home-sewing-interest" type="button" disabled>
            I am interested!
          </button>
        </div>
      </div>
      <footer className="home-footer">
        <div>
          <h2>Explore</h2>
          <Link to="/products?search=mug">Mugs</Link>
          <Link to="/products?search=scrunch">Scrunchies</Link>
          <Link to="/products?search=bag">Bags</Link>
          <Link to="/products?search=earring">Earrings</Link>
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
          <span>Privacy policy</span>
          <span>Terms of use</span>
        </div>
      </footer>
    </main>
  );
}

export default Home;
