import { useTranslation } from "react-i18next";

const Offer = () => {
  const { t } = useTranslation();
  const items = t("offer.items", { returnObjects: true });

  return (
    <section className="section" id="paquete">
      <div className="container">
        <p className="eyebrow"><span className="dim">{t("offer.eyebrow-sector")}</span> {t("offer.eyebrow-label")}</p>
        <div className="offer reveal">
          <h2>{t("offer.heading")}</h2>
          <p className="offer-sub">{t("offer.subtitle")}</p>
          <ul className="offer-list">
            {items.map((item) => (
              <li key={item}>
                <svg viewBox="0 0 24 24" fill="none"><path d="M20 6 9 17l-5-5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
                {item}
              </li>
            ))}
          </ul>
          <div className="offer-actions">
            <a href="#contacto" className="btn btn-flare">{t("offer.cta")}</a>
            <a href="/sample-report.html" className="btn btn-ghost" target="_blank" rel="noopener">{t("offer.sample")}</a>
          </div>
          <p className="offer-note">{t("offer.sample-note")}</p>
        </div>
      </div>
    </section>
  );
};

export default Offer;
