import { useTranslation } from "react-i18next";

const Founder = () => {
  const { t } = useTranslation();
  const creds = t("founder.creds", { returnObjects: true });

  return (
    <div className="founder-card">
      <div className="founder-caption">{t("founder.role")}</div>
      <div className="founder-name">{t("founder.name")}</div>
      <p className="founder-bio">{t("founder.bio")}</p>
      <ul className="founder-creds">
        {creds.map((cred) => (
          <li key={cred}>
            <svg viewBox="0 0 24 24" fill="none"><path d="M20 6 9 17l-5-5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
            {cred}
          </li>
        ))}
      </ul>
      <a className="team-link" href="https://linkedin.com/in/edgardokrause/" target="_blank" rel="noopener">
        {t("founder.linkedin")} →
      </a>
    </div>
  );
};

export default Founder;
