import {
  SEO_ROUTES,
  SITE_NAME,
  SITE_URL,
  buildStructuredDataForRoute,
  getCanonicalUrl,
  type RouteSeoEntry,
} from '../data/seoConfig';
import { TOOLS_CATALOG, TOOL_CATEGORIES } from '../data/toolsCatalog';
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

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeJsonLd(obj: unknown): string {
  return JSON.stringify(obj).replace(/<\//g, '<\\/');
}

function renderNavHtml(): string {
  const toolLinks = TOOLS_CATALOG.map(
    (t) => `<a href="${escapeHtml(t.path)}">${escapeHtml(t.name)}</a>`
  ).join(' ');
  return `<header><nav aria-label="Primary"><a href="/">${escapeHtml(
    SITE_NAME
  )}</a> ${toolLinks} <a href="/privacy-policy.html">Privacy Policy</a> <a href="/terms-of-service.html">Terms of Service</a></nav></header>`;
}

function renderFooterHtml(): string {
  const categoryLists = TOOL_CATEGORIES.map((cat) => {
    const items = TOOLS_CATALOG.filter((t) => t.categoryId === cat.id)
      .map((t) => `<li><a href="${escapeHtml(t.path)}">${escapeHtml(t.name)}</a></li>`)
      .join('');
    return `<section><h3>${escapeHtml(cat.title)}</h3><ul>${items}</ul></section>`;
  }).join('');
  return `<footer>${categoryLists}<p><a href="/privacy-policy.html">Privacy Policy</a> | <a href="/terms-of-service.html">Terms of Service</a></p></footer>`;
}

function renderHomeBody(entry: RouteSeoEntry): string {
  const categoriesHtml = TOOL_CATEGORIES.map((cat) => {
    const tools = TOOLS_CATALOG.filter((t) => t.categoryId === cat.id)
      .map(
        (t) =>
          `<article><h3><a href="${escapeHtml(t.path)}">${escapeHtml(t.name)}</a></h3><p>${escapeHtml(
            t.shortDesc
          )}</p></article>`
      )
      .join('');
    return `<section><h2>${escapeHtml(cat.title)}</h2><p>${escapeHtml(
      cat.description
    )}</p>${tools}</section>`;
  }).join('');

  return `<main>
    <section>
      <h1>${escapeHtml(entry.h1)}</h1>
      <p>${escapeHtml(entry.description)}</p>
    </section>
    <section id="directory">
      <h2>All Tools – Quick Access</h2>
      ${categoriesHtml}
    </section>
    <section>
      <h2>Free Browser Tools Built Around Three Focused Categories</h2>
      <p>TollsList.site brings financial calculators, domain and text tools, and browser-based security utilities together with zero registration required.</p>
    </section>
  </main>`;
}

function renderToolBody(entry: RouteSeoEntry): string {
  const faqs = ROUTE_FAQS[entry.path] || [];
  const guide = entry.guide;

  const dedicatedHtml = guide?.dedicatedSections
    ? guide.dedicatedSections
        .map(
          (sec) => `<section>
            <h3>${escapeHtml(sec.heading)}</h3>
            <p>${escapeHtml(sec.body)}</p>
            <ul>${sec.steps.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}</ul>
            <p><strong>${escapeHtml(sec.example.label)}:</strong> ${escapeHtml(
              sec.example.input
            )} -> ${escapeHtml(sec.example.output)}</p>
          </section>`
        )
        .join('')
    : '';

  const guideHtml = guide
    ? `<article>
        <h2>${escapeHtml(guide.introHeading)}</h2>
        <p>${escapeHtml(guide.introText)}</p>
        <h3>${escapeHtml(guide.howItWorksHeading)}</h3>
        <p>${escapeHtml(guide.howItWorksText)}</p>
        <ol>${guide.steps.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}</ol>
        ${dedicatedHtml}
        <h3>Practical Examples</h3>
        ${guide.examples
          .map(
            (ex) =>
              `<p><strong>${escapeHtml(ex.label)}:</strong> ${escapeHtml(ex.input)} — ${escapeHtml(
                ex.output
              )}</p>`
          )
          .join('')}
        <h3>${escapeHtml(guide.limitationsHeading)}</h3>
        <ul>${guide.limitations.map((l) => `<li>${escapeHtml(l)}</li>`).join('')}</ul>
        <h3>Related Tools &amp; Next Steps</h3>
        <ul>${guide.relatedLinks
          .map(
            (rel) =>
              `<li><a href="${escapeHtml(rel.path)}">${escapeHtml(rel.anchorText)}</a> — ${escapeHtml(
                rel.context
              )}</li>`
          )
          .join('')}</ul>
      </article>`
    : '';

  const faqHtml =
    faqs.length > 0
      ? `<section><h2>Frequently Asked Questions</h2>${faqs
          .map(
            (item) =>
              `<div><h3>${escapeHtml(item.question)}</h3><p>${escapeHtml(item.answer)}</p></div>`
          )
          .join('')}</section>`
      : '';

  return `<main>
    <nav aria-label="Breadcrumb"><a href="/">Tools Directory</a> / <a href="/#categories">${escapeHtml(
      entry.categoryName || 'Tools'
    )}</a> / <span>${escapeHtml(entry.h1)}</span></nav>
    <h1>${escapeHtml(entry.h1)}</h1>
    <p>${escapeHtml(entry.description)}</p>
    ${guideHtml}
    ${faqHtml}
  </main>`;
}

function renderLegalBody(entry: RouteSeoEntry): string {
  return `<main>
    <h1>${escapeHtml(entry.h1)}</h1>
    <p>${escapeHtml(entry.description)}</p>
    <p><a href="/">Back to TollsList.site Free Online Tools Directory</a></p>
  </main>`;
}

export function renderPrerenderedHtml(baseHtml: string, pathname: string): string {
  const entry = SEO_ROUTES[pathname];
  if (!entry) return baseHtml;

  const canonicalUrl = getCanonicalUrl(entry.path);
  const faqs = ROUTE_FAQS[entry.path];
  const schemas = buildStructuredDataForRoute(entry.path, faqs);
  const jsonLdScript = `<script type="application/ld+json" id="tollslist-jsonld">${escapeJsonLd(
    schemas.length === 1 ? schemas[0] : schemas
  )}</script>`;

  let html = baseHtml
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(entry.title)}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="description" content="${escapeHtml(entry.description)}" />`
    )
    .replace(
      /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="robots" content="${escapeHtml(entry.robots)}" />`
    )
    .replace(
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
      `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`
    )
    .replace(
      /<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:type" content="${escapeHtml(entry.ogType)}" />`
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:title" content="${escapeHtml(entry.title)}" />`
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:description" content="${escapeHtml(entry.description)}" />`
    )
    .replace(
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:url" content="${escapeHtml(canonicalUrl)}" />`
    )
    .replace(
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:title" content="${escapeHtml(entry.title)}" />`
    )
    .replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:description" content="${escapeHtml(entry.description)}" />`
    );

  // Remove any stale JSON-LD script if re-run and insert route-specific JSON-LD in <head>
  html = html.replace(/<script\s+type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/gi, '');
  html = html.replace('</head>', `    ${jsonLdScript}\n  </head>`);

  const bodyContent =
    entry.pageKind === 'home'
      ? renderHomeBody(entry)
      : entry.pageKind === 'tool'
      ? renderToolBody(entry)
      : renderLegalBody(entry);

  // Pre-populate <div id="root"> with visible semantic crawlable HTML; React createRoot mounts cleanly over it.
  const cleanSnapshot = `<div id="root"><div class="max-w-5xl mx-auto px-4 py-8 text-slate-900">${renderNavHtml()}${bodyContent}${renderFooterHtml()}</div></div>`;

  html = html.replace(/<div\s+id="root"\s*><\/div>/i, cleanSnapshot);

  return html;
}

export function getPrerenderRoutes(): { pathname: string; outputFile: string }[] {
  return Object.keys(SEO_ROUTES).map((routePath) => ({
    pathname: routePath,
    outputFile: routePath === '/' ? 'index.html' : routePath.replace(/^\//, ''),
  }));
}
