import { useTranslation } from "react-i18next";

const services = [
  {
    key: "pentesting",
    icon: <path d="M12 2 3 6v6c0 5.2 3.6 9.9 9 11 5.4-1.1 9-5.8 9-11V6l-9-4Z" />,
    iconExtra: <path d="m9 12 2 2 4-4" />,
  },
  {
    key: "cloud-audit",
    icon: <path d="M7 18a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 18 10.5a3.75 3.75 0 0 1-.5 7.5H7Z" />,
  },
  {
    key: "ai-security",
    icon: <path d="M12 3v3M12 18v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M3 12h3M18 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1" />,
    iconExtra: <circle cx="12" cy="12" r="3.6" />,
  },
  {
    key: "compliance-prep",
    icon: <path d="M12 2 3 6v6c0 5.2 3.6 9.9 9 11 5.4-1.1 9-5.8 9-11V6l-9-4Z" />,
    iconExtra: <path d="M12 8v5M12 16h.01" strokeLinecap="round" />,
  },
];

const Expertise = () => {
  const { t } = useTranslation();
  return (
    <section className="section" id="servicios">
      <div className="container">
        <div className="section-head">
          <p className="eyebrow"><span className="dim">{t("services.eyebrow-sector")}</span> {t("services.eyebrow-label")}</p>
          <h2>{t("services.heading")}</h2>
          <p>{t("services.subtitle")}</p>
        </div>

        <div className="services-grid">
          {services.map((service, i) => (
            <div className="service-card" key={service.key}>
              <span className="idx">{String(i + 1).padStart(2, "0")}</span>
              <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round">
                {service.icon}
                {service.iconExtra}
              </svg>
              <h3>{t(`services.${service.key}.title`)}</h3>
              <p>{t(`services.${service.key}.description`)}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Expertise;
