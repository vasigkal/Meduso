import { useLanguage } from "../language";
import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import Footer from "../components/Footer";
import "./About.css";

function About() {
  const { t } = useLanguage();
  const { hash, key } = useLocation();

  useEffect(() => {
    if (hash === "#contact") {
      document.getElementById("contact")?.scrollIntoView();
    } else {
      window.scrollTo(0, 0);
    }
  }, [hash, key]);

  return (
    <div className="page-with-footer">
      <main className="about-page">
        <section className="about-story" aria-labelledby="about-title">
          <div className="about-story-copy">
            <h1 id="about-title">{t("About Meduso")}</h1>
            <p>{t("I’m Vaso. I love bold colours, playful details and a good celebration. That same spirit finds its way into every creation I make for Meduso.")}</p>
          </div>
          <img className="about-portrait" src="/home/Vaso.png" alt={t("Vaso wearing a colourful skirt")} />
        </section>

        <section id="contact" className="about-contact" aria-labelledby="contact-title">
          <h2 id="contact-title">{t("Contact information")}</h2>
          <dl>
            <div>
              <dt>{t("Store address")}</dt>
              <dd>{t("Philippou 10, Veria 591 32")}</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>XXX</dd>
            </div>
            <div>
              <dt>{t("Phone")}</dt>
              <dd><a href="tel:+306974057577">697 405 7577</a></dd>
            </div>
            <div>
              <dt>Instagram</dt>
              <dd><a href="https://www.instagram.com/medusso9/">@medusso9</a></dd>
            </div>
            <div>
              <dt>{t("Opening hours")}</dt>
              <dd>{t("Tuesday 17:30–21:00")}</dd>
              <dd>{t("Thursday 17:30–21:00")}</dd>
              <dd>{t("Friday 17:30–21:00")}</dd>
              <dd>{t("Saturday 09:30–14:30")}</dd>
            </div>
          </dl>
        </section>
      </main>
      <Footer />
    </div>
  );
}

export default About;
