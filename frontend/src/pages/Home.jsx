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
        <img
          className="home-feature"
          src="/home/Vaso.png"
          alt="Η Βάσω με πολύχρωμη φούστα"
        />
        <img
          className="home-feature"
          src="/home/Sewing.png"
          alt="Πλεκτή κίτρινη μπλούζα και εμπριμέ φούστα"
        />
      </div>
    </main>
  );
}

export default Home;
