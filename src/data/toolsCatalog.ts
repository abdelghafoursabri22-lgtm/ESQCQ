export type ToolCategoryId = 'financial' | 'security-dev' | 'text-domain';

export interface ToolCatalogItem {
  id: string;
  name: string;
  path: string;
  categoryId: ToolCategoryId;
  categoryLabel: string;
  shortDesc: string;
  processingMode: 'Local Browser' | 'Live Market API' | 'Cloud Relay';
  isLocalOnly: boolean;
  keywords: string[];
}

export interface ToolCategoryMeta {
  id: ToolCategoryId;
  label: string;
  title: string;
  description: string;
}

export const TOOL_CATEGORIES: ToolCategoryMeta[] = [
  {
    id: 'financial',
    label: 'FINANCIAL TOOLS',
    title: 'Financial Tools',
    description: 'Fee calculators and live currency exchange conversions built for clarity and speed.',
  },
  {
    id: 'security-dev',
    label: 'SECURITY & DEV TOOLS',
    title: 'Security & Dev Tools',
    description: 'Developer test generators, local 2FA TOTP codes, and cross-device sharing.',
  },
  {
    id: 'text-domain',
    label: 'TEXT & DOMAIN TOOLS',
    title: 'Text & Domain Tools',
    description: 'Clean workspace for domain and email extraction, multi-line find & replace, and bulk HTTPS formatting.',
  },
];

export const TOOLS_CATALOG: ToolCatalogItem[] = [
  {
    id: 'paypal-fee',
    name: 'PayPal Fee Calculator',
    path: '/paypal-fee-calculator.html',
    categoryId: 'financial',
    categoryLabel: 'FINANCIAL TOOLS',
    shortDesc: 'Calculate exact PayPal merchant fees, net payout, and invoice gross amounts across fee tiers.',
    processingMode: 'Local Browser',
    isLocalOnly: true,
    keywords: ['paypal', 'fee', 'calculator', 'invoice', 'merchant'],
  },
  {
    id: 'cash-plus',
    name: 'Cash Plus FEE Calculator',
    path: '/cash-plus-calculator.html',
    categoryId: 'financial',
    categoryLabel: 'FINANCIAL TOOLS',
    shortDesc: 'Look up national transfer fees for Cash Plus Morocco and see sender totals instantly.',
    processingMode: 'Local Browser',
    isLocalOnly: true,
    keywords: ['cash plus', 'morocco', 'dh', 'transfer', 'fee'],
  },
  {
    id: 'currency-exchange',
    name: 'Currency Exchange',
    path: '/currency-converter.html',
    categoryId: 'financial',
    categoryLabel: 'FINANCIAL TOOLS',
    shortDesc: 'Convert MAD, USD, EUR, GBP, and SAR with live mid-market exchange rate updates.',
    processingMode: 'Live Market API',
    isLocalOnly: false,
    keywords: ['currency', 'mad', 'usd', 'eur', 'exchange', 'rates'],
  },
  {
    id: 'bin-generator',
    name: 'BIN Generator',
    path: '/bin-generator.html',
    categoryId: 'security-dev',
    categoryLabel: 'SECURITY & DEV TOOLS',
    shortDesc: 'Generate Luhn-valid dummy card numbers in PIPE, CSV, or JSON format for QA sandbox testing.',
    processingMode: 'Local Browser',
    isLocalOnly: true,
    keywords: ['bin', 'luhn', 'test', 'card', 'qa', 'sandbox'],
  },
  {
    id: '2fa-authenticator',
    name: '2FA Authenticator',
    path: '/2fa-authenticator.html',
    categoryId: 'security-dev',
    categoryLabel: 'SECURITY & DEV TOOLS',
    shortDesc: 'Generate 6-digit TOTP verification codes locally from Base32 secrets with live countdowns.',
    processingMode: 'Local Browser',
    isLocalOnly: true,
    keywords: ['2fa', 'totp', 'authenticator', 'otp', 'security', 'token'],
  },
  {
    id: 'p2p-share',
    name: 'P2P Share',
    path: '/file-transfer.html',
    categoryId: 'security-dev',
    categoryLabel: 'SECURITY & DEV TOOLS',
    shortDesc: 'Share text snippets, links, and files across devices using 6-digit passcodes and QR codes.',
    processingMode: 'Cloud Relay',
    isLocalOnly: false,
    keywords: ['p2p', 'share', 'file', 'transfer', 'qr', 'clipboard'],
  },
  {
    id: 'domain-text-toolkit',
    name: 'Domain & Text Toolkit',
    path: '/domain-text-toolkit.html',
    categoryId: 'text-domain',
    categoryLabel: 'TEXT & DOMAIN TOOLS',
    shortDesc: 'Extract domains, URLs, and emails, run find & replace, and add HTTPS to domain lists locally.',
    processingMode: 'Local Browser',
    isLocalOnly: true,
    keywords: ['domain', 'toolkit', 'extract', 'replace', 'https', 'txt', 'url'],
  },
  {
    id: 'email-extractor',
    name: 'Email Extractor',
    path: '/email-extractor.html',
    categoryId: 'text-domain',
    categoryLabel: 'TEXT & DOMAIN TOOLS',
    shortDesc: 'Extract valid email addresses from text, URLs, or HTML snippets, remove duplicates, and export TXT.',
    processingMode: 'Local Browser',
    isLocalOnly: true,
    keywords: ['email', 'extractor', 'extract emails', 'email list', 'deduplicate', 'txt', 'addresses'],
  },
];
