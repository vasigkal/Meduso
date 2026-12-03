import { useLanguage } from "../language";
import { useContext } from "react";
import Link from "../components/SiteLink";
import { StoreContentContext } from "../storeContent";
import Footer from "../components/Footer";
import "./Home.css";

function Home() {
  const { language, t } = useLanguage();
  const { sewing, sewingEl } = useContext(StoreContentContext);
  const workshop = language === "el" ? sewingEl : sewing;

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
            <span>{t("Explore our products and find")}</span>
            <span>{t("something that speaks to")}{" "}<strong className="home-accent">{t("you")}</strong>.</span>
          </p>

          <Link to="/products" className="home-button">{t("Explore products")}</Link>
        </div>
      </section>
      <div className="home-features">
        <div className="home-feature home-feature-vaso">
          <img
            className="home-vaso-portrait"
            src="/home/Vaso.png"
            alt={t("Vaso wearing a colorful skirt")}
          />
          <p className="home-vaso-intro">{t("Hi, I’m Vaso! I love bold colors, playful details and a good celebration. Life is more beautiful when we share laughter, dance and a little joy. That same spirit finds its way into every creation I make.")}</p>
          <Link className="home-vaso-about" to="/about">{t("About us")}</Link>
        </div>
        <div className="home-feature home-feature-sewing">
          <img
            className="home-sewing-image"
            src="/home/Sewing.png"
            alt={t("Yellow knitted top and patterned skirt")}
          />
          <div className="home-sewing-info">
            <h2>{workshop.title}</h2>
            {workshop.body.split(/\n\s*\n/).map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
          <Link className="home-sewing-interest" to="/about#contact">
            {workshop.buttonLabel}
          </Link>
        </div>
      </div>
      <Footer />
    </main>
  );
}

export default Home;
