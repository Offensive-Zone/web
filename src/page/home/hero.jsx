import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";

const Hero = () => {
  const { t } = useTranslation();
  const sweepRef = useRef(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!sweepRef.current || prefersReduced) return;
    let angle = 0;
    let frame;
    const spin = () => {
      angle = (angle + 0.15) % 360;
      if (sweepRef.current) sweepRef.current.style.transform = `rotate(${angle}deg)`;
      frame = requestAnimationFrame(spin);
    };
    frame = requestAnimationFrame(spin);
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <header className="hero" id="inicio">
      <div className="grid-bg"></div>
      <svg className="radar" viewBox="0 0 900 900" fill="none">
        <circle cx="450" cy="450" r="120" stroke="#232B3A" strokeWidth="1" />
        <circle cx="450" cy="450" r="230" stroke="#232B3A" strokeWidth="1" />
        <circle cx="450" cy="450" r="340" stroke="#232B3A" strokeWidth="1" />
        <circle cx="450" cy="450" r="440" stroke="#1A2029" strokeWidth="1" />
        <g ref={sweepRef} style={{ transformOrigin: "450px 450px" }}>
          <path d="M450 450 L450 20 A430 430 0 0 1 800 250 Z" fill="url(#sweepGrad)" />
        </g>
        <defs>
          <radialGradient id="sweepGrad" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(450 450) rotate(45) scale(430)">
            <stop stopColor="#FF5A29" stopOpacity="0.22" />
            <stop offset="1" stopColor="#FF5A29" stopOpacity="0" />
          </radialGradient>
        </defs>
      </svg>

      <div className="container hero-grid">
        <div>
          <p className="eyebrow"><span className="dim">{t("hero.eyebrow-sector")}</span> {t("hero.eyebrow-label")}</p>
          <h1 className="reveal">
            {t("hero.title-line1")}<br />
            {t("hero.title-line2")} <em>{t("hero.title-em")}</em>
            {t("hero.title-line3") ? <>{" "}<br />{t("hero.title-line3")}</> : null}
          </h1>
          <p className="hero-sub reveal">{t("hero.subtitle")}</p>
          <div className="hero-actions reveal">
            <a href="#contacto" className="btn btn-flare">{t("hero.cta-primary")}</a>
            <a href="#servicios" className="btn btn-ghost">{t("hero.cta-secondary")}</a>
          </div>
          <div className="hero-stats reveal">
            <div><span className="num">{t("hero.stat1-num")}</span><span className="lbl">{t("hero.stat1-label")}</span></div>
            <div><span className="num">{t("hero.stat2-num")}</span><span className="lbl">{t("hero.stat2-label")}</span></div>
            <div><span className="num">{t("hero.stat3-num")}</span><span className="lbl">{t("hero.stat3-label")}</span></div>
          </div>
        </div>

        <div className="id-card finding-card reveal">
          <div className="finding">
            <div className="finding-head">
              <span className="finding-id">{t("hero.sample.id")}</span>
              <span className="finding-sev">{t("hero.sample.severity")}</span>
            </div>
            <h3>{t("hero.sample.title")}</h3>
            <dl>
              <dt>{t("hero.sample.asset-label")}</dt>
              <dd>{t("hero.sample.asset")}</dd>
              <dt>{t("hero.sample.impact-label")}</dt>
              <dd>{t("hero.sample.impact")}</dd>
              <dt>{t("hero.sample.fix-label")}</dt>
              <dd>{t("hero.sample.fix")}</dd>
            </dl>
          </div>
          <div className="id-caption">
            <span>{t("hero.sample.caption")}</span>
            <span className="tag">
              <svg viewBox="0 0 24 24" fill="none"><path d="M20 6 9 17l-5-5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
              {t("hero.sample.status")}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Hero;
