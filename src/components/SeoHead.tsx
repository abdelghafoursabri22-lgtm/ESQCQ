import { useEffect } from 'react';
import {
  SEO_ROUTES,
  SITE_NAME,
  buildStructuredDataForRoute,
  getCanonicalUrl,
  getSeoRoute,
} from '../data/seoConfig';
import {
  FAQ_ITEMS,
  CASH_PLUS_FAQ,
  CURRENCY_FAQ,
  BIN_GENERATOR_FAQ,
  AUTHENTICATOR_FAQ,
  FILE_SHARE_FAQ,
  DOMAIN_TEXT_TOOLKIT_FAQ,
  EMAIL_EXTRACTOR_FAQ,
} from '../constants';

const ROUTE_FAQS: Record<string, { question: string; answer: string }[]> = {
  '/paypal-fee-calculator.html': FAQ_ITEMS,
  '/cash-plus-calculator.html': CASH_PLUS_FAQ,
  '/currency-converter.html': CURRENCY_FAQ,
  '/bin-generator.html': BIN_GENERATOR_FAQ,
  '/2fa-authenticator.html': AUTHENTICATOR_FAQ,
  '/file-transfer.html': FILE_SHARE_FAQ,
  '/domain-text-toolkit.html': DOMAIN_TEXT_TOOLKIT_FAQ,
  '/email-extractor.html': EMAIL_EXTRACTOR_FAQ,
};

function upsertMetaTag(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string): void {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export default function SeoHead({ pathname }: { pathname: string }) {
  useEffect(() => {
    const isKnownRoute = Object.prototype.hasOwnProperty.call(
      SEO_ROUTES,
      pathname === '' ? '/' : pathname
    );
    const seo = getSeoRoute(pathname);
    const canonicalUrl = getCanonicalUrl(pathname);
    const robotsDirective = isKnownRoute ? seo.robots : 'noindex, follow';

    document.title = seo.title;

    upsertMetaTag('name', 'description', seo.description);
    upsertMetaTag('name', 'robots', robotsDirective);
    upsertCanonical(canonicalUrl);

    upsertMetaTag('property', 'og:type', seo.ogType);
    upsertMetaTag('property', 'og:site_name', SITE_NAME);
    upsertMetaTag('property', 'og:title', seo.title);
    upsertMetaTag('property', 'og:description', seo.description);
    upsertMetaTag('property', 'og:url', canonicalUrl);
    upsertMetaTag('property', 'og:locale', 'en_US');

    upsertMetaTag('name', 'twitter:card', 'summary_large_image');
    upsertMetaTag('name', 'twitter:title', seo.title);
    upsertMetaTag('name', 'twitter:description', seo.description);

    // Replace JSON-LD script cleanly to avoid duplicates across client navigation
    const existingScripts = document.head.querySelectorAll('script[type="application/ld+json"]');
    existingScripts.forEach((node) => node.remove());

    if (isKnownRoute) {
      const schemas = buildStructuredDataForRoute(seo.path, ROUTE_FAQS[seo.path]);
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.id = 'tollslist-jsonld';
      script.textContent = JSON.stringify(schemas.length === 1 ? schemas[0] : schemas);
      document.head.appendChild(script);
    }
  }, [pathname]);

  return null;
}
