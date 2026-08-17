// Meta Pixel (client-side) — pauta Ads → LP. Solo el Pixel ID, que es público
// (viaja en el cliente). Sin CAPI: no hay servidor y el bundle es público.

const META_PIXEL_ID = '2061933164650531';
const CONTACT_ONCE_KEY = 'aa-px-contact';

interface FbqFn {
  (...args: unknown[]): void;
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[][];
  loaded?: boolean;
  version?: string;
}

function loadFbevents(): void {
  const w = window as unknown as { fbq?: FbqFn; _fbq?: FbqFn };
  if (w.fbq) return;

  const fbq: FbqFn = function (...args: unknown[]) {
    fbq.callMethod ? fbq.callMethod.apply(fbq, args) : fbq.queue.push(args);
  } as FbqFn;
  fbq.queue = [];
  fbq.loaded = true;
  fbq.version = '2.0';
  w.fbq = fbq;
  w._fbq = w._fbq || fbq;

  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://connect.facebook.net/en_US/fbevents.js';
  const first = document.getElementsByTagName('script')[0];
  first?.parentNode?.insertBefore(script, first);
}

function trackContact(): void {
  try {
    if (sessionStorage.getItem(CONTACT_ONCE_KEY)) return;
    sessionStorage.setItem(CONTACT_ONCE_KEY, '1');
  } catch {
    // sessionStorage puede fallar en iframe/privado; igual disparamos.
  }
  const fbq = (window as unknown as { fbq?: FbqFn }).fbq;
  fbq?.('track', 'Contact');
}

function initContactTracking(): void {
  document.addEventListener('click', (e) => {
    const link = (e.target as Element | null)?.closest<HTMLAnchorElement>('a[href="#contacto"]');
    if (!link) return;
    trackContact();
  });
}

export function initMetaPixel(): void {
  loadFbevents();
  const fbq = (window as unknown as { fbq: FbqFn }).fbq;
  fbq('init', META_PIXEL_ID);
  fbq('track', 'PageView');
  initContactTracking();
}
