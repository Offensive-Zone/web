import React, { useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import { I18nextProvider } from 'react-i18next';
import App from './App';
import i18n from './i18.js';
import './index.css';
import './theme/tactical.css';

// Analytics are loaded from here (not inline in index.html) so the CSP in
// public/_headers can forbid inline scripts.
function injectGAScript() {
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', 'G-DV8V4S03Y2');

  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://www.googletagmanager.com/gtag/js?id=G-DV8V4S03Y2';
  document.head.appendChild(script);
}

function injectMetaPixel() {
  if (window.fbq) return;
  const fbq = function () {
    fbq.callMethod ? fbq.callMethod.apply(fbq, arguments) : fbq.queue.push(arguments);
  };
  window.fbq = fbq;
  if (!window._fbq) window._fbq = fbq;
  fbq.push = fbq;
  fbq.loaded = true;
  fbq.version = '2.0';
  fbq.queue = [];

  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://connect.facebook.net/en_US/fbevents.js';
  document.head.appendChild(script);

  fbq('init', '400663139734926');
  fbq('track', 'PageView');
}

function injectAnalytics() {
  injectGAScript();
  injectMetaPixel();
}

function Index() {
  useEffect(() => {
    // Deferred so analytics don't compete with the initial render/LCP on slow connections.
    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(injectAnalytics, { timeout: 3000 });
    } else {
      window.addEventListener('load', () => setTimeout(injectAnalytics, 1000));
    }
  }, []); // Se ejecuta solo una vez al montar el componente

  return (
    <React.StrictMode>
      <I18nextProvider i18n={i18n}>
        <App />
      </I18nextProvider>
    </React.StrictMode>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<Index />);



