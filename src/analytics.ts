type UmamiEventData = Record<string, string | number | boolean>;

declare global {
  interface Window {
    umami?: {
      track: (eventName: string, eventData?: UmamiEventData) => void;
    };
  }
}

const scriptUrl = import.meta.env.VITE_UMAMI_SCRIPT_URL;
const websiteId = import.meta.env.VITE_UMAMI_WEBSITE_ID;

let initialized = false;

export function initializeAnalytics() {
  if (initialized || !scriptUrl || !websiteId || typeof document === 'undefined') return;
  if (document.querySelector('script[data-portfolio-analytics]')) {
    initialized = true;
    return;
  }

  const script = document.createElement('script');
  script.defer = true;
  script.src = scriptUrl;
  script.dataset.websiteId = websiteId;
  script.dataset.domains = 'ogapolat.github.io';
  script.dataset.portfolioAnalytics = 'true';
  script.async = true;
  document.head.appendChild(script);
  initialized = true;
}

export function trackEvent(name: string, data?: UmamiEventData) {
  if (!name || !window.umami) return;
  window.umami.track(name, data);
}
