/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion, AnimatePresence } from 'motion/react';
import {
  Menu,
  X,
  Search,
  Sparkles,
  ArrowRight,
  ChevronDown,
  LayoutGrid,
  Star,
} from 'lucide-react';
import { ToastProvider } from './components/ui/ToastProvider';
import { ToolPageLayout, ToolHeader, ToolSeoGuideSection } from './components/ui/ToolShell';
import SeoHead from './components/SeoHead';
import { useState, useEffect, useRef, lazy, Suspense } from 'react';
import { Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import Home from './components/Home';
import PrivacyPolicy from './components/PrivacyPolicy';
import TermsOfService from './components/TermsOfService';
import FAQ from './components/FAQ';
import {
  FAQ_ITEMS,
  CASH_PLUS_FAQ,
  CURRENCY_FAQ,
  BIN_GENERATOR_FAQ,
  AUTHENTICATOR_FAQ,
  FILE_SHARE_FAQ,
  DOMAIN_TEXT_TOOLKIT_FAQ,
  EMAIL_EXTRACTOR_FAQ,
} from './constants';
import { TOOLS_CATALOG, TOOL_CATEGORIES } from './data/toolsCatalog';
import { SEO_ROUTES } from './data/seoConfig';
import { getToolIcon } from './components/ToolIcon';

const Calculator = lazy(() => import('./components/Calculator'));
const CashPlusCalculator = lazy(() => import('./components/CashPlusCalculator'));
const CurrencyConverter = lazy(() => import('./components/CurrencyConverter'));
const BinGenerator = lazy(() => import('./components/BinGenerator'));
const Authenticator = lazy(() => import('./components/Authenticator'));
const FileShare = lazy(() => import('./components/FileShare'));
const DomainTextToolkit = lazy(() => import('./components/DomainTextToolkit'));
const EmailExtractor = lazy(() => import('./components/EmailExtractor'));
import {
  recordRecentToolId,
  searchToolsGrouped,
  useToolDiscoveryPrefs,
} from './utils/toolDiscovery';

export default function App() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isQuickAccessOpen, setIsQuickAccessOpen] = useState(false);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [globalSearchQuery, setGlobalSearchQuery] = useState('');

  const quickAccessRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const location = useLocation();
  const navigate = useNavigate();
  const { isFavorite } = useToolDiscoveryPrefs();

  // Record recently used tool automatically whenever a tool route is opened
  useEffect(() => {
    const matchedTool = TOOLS_CATALOG.find((tool) => tool.path === location.pathname);
    if (matchedTool) {
      recordRecentToolId(matchedTool.id);
    }
  }, [location.pathname]);

  // Close menus and scroll to top or hash target on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsQuickAccessOpen(false);
    setIsSearchModalOpen(false);
    setGlobalSearchQuery('');

    if (location.hash) {
      const targetId = location.hash.replace('#', '');
      setTimeout(() => {
        const el = document.getElementById(targetId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 80);
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [location]);

  // Global Ctrl+K / Cmd+K shortcut to open search, Escape to close menus/search
  useEffect(() => {
    function handleGlobalKeyDown(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setIsQuickAccessOpen(false);
        setIsMobileMenuOpen(false);
        setIsSearchModalOpen((prev) => !prev);
      } else if (event.key === 'Escape') {
        setIsSearchModalOpen(false);
        setIsQuickAccessOpen(false);
        setIsMobileMenuOpen(false);
      }
    }
    document.addEventListener('keydown', handleGlobalKeyDown);
    return () => {
      document.removeEventListener('keydown', handleGlobalKeyDown);
    };
  }, []);

  // Auto-focus global search input when opened
  useEffect(() => {
    if (isSearchModalOpen) {
      const timer = setTimeout(() => {
        searchInputRef.current?.focus();
      }, 40);
      return () => clearTimeout(timer);
    }
  }, [isSearchModalOpen]);

  // Close Quick Access dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (quickAccessRef.current && !quickAccessRef.current.contains(event.target as Node)) {
        setIsQuickAccessOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const groupedSearchResults = searchToolsGrouped(globalSearchQuery);
  const totalSearchMatches = groupedSearchResults.reduce(
    (sum, group) => sum + group.tools.length,
    0
  );

  const toolContent: Record<
    string,
    {
      toolId: string;
      title: string;
      description: string;
      faq: { question: string; answer: string }[];
      faqTitle: string;
      categoryId: 'financial' | 'security-dev' | 'text-domain';
      categoryName: string;
      processingMode: string;
      isLocalOnly: boolean;
      component: React.ReactNode;
      layout: 'split' | 'wide';
    }
  > = {
    '/paypal-fee-calculator.html': {
      toolId: 'paypal-fee',
      title: 'PayPal Fee Calculator',
      description:
        'Estimate PayPal transaction fees, net payout, and invoice gross amounts locally in your browser.',
      faq: FAQ_ITEMS,
      faqTitle: 'PayPal Fees Explained',
      categoryId: 'financial' as const,
      categoryName: 'Financial Tools',
      processingMode: 'Runs Locally in Browser',
      isLocalOnly: true,
      component: <Calculator />,
      layout: 'split' as const,
    },
    '/cash-plus-calculator.html': {
      toolId: 'cash-plus',
      title: 'Cash Plus Fee Calculator',
      description:
        'Estimate national Cash Plus Morocco transfer fees and see total sender cost and recipient payouts.',
      faq: CASH_PLUS_FAQ,
      faqTitle: 'Cash Plus Help Center',
      categoryId: 'financial' as const,
      categoryName: 'Financial Tools',
      processingMode: 'Runs Locally in Browser',
      isLocalOnly: true,
      component: <CashPlusCalculator />,
      layout: 'split' as const,
    },
    '/currency-converter.html': {
      toolId: 'currency-exchange',
      title: 'Free Currency Converter',
      description:
        'Convert Moroccan Dirham (MAD), USD, EUR, GBP, and SAR with exchange rates loaded directly in your browser.',
      faq: CURRENCY_FAQ,
      faqTitle: 'Currency Exchange Rates',
      categoryId: 'financial' as const,
      categoryName: 'Financial Tools',
      processingMode: 'Live Market API',
      isLocalOnly: false,
      component: <CurrencyConverter />,
      layout: 'split' as const,
    },
    '/bin-generator.html': {
      toolId: 'bin-generator',
      title: 'Free BIN Generator',
      description:
        'Generate Luhn-valid synthetic test card numbers in PIPE, CSV, or JSON formats strictly for QA sandbox testing.',
      faq: BIN_GENERATOR_FAQ,
      faqTitle: 'BIN Generator FAQ',
      categoryId: 'security-dev' as const,
      categoryName: 'Security & Dev Tools',
      processingMode: 'Runs Locally in Browser',
      isLocalOnly: true,
      component: <BinGenerator />,
      layout: 'split' as const,
    },
    '/2fa-authenticator.html': {
      toolId: '2fa-authenticator',
      title: 'Free Online 2FA Authenticator',
      description:
        'Generate time-based 6-digit TOTP verification codes locally in browser memory without transmitting secrets.',
      faq: AUTHENTICATOR_FAQ,
      faqTitle: 'Authenticator Help Center',
      categoryId: 'security-dev' as const,
      categoryName: 'Security & Dev Tools',
      processingMode: 'Runs Locally in Browser',
      isLocalOnly: true,
      component: <Authenticator />,
      layout: 'split' as const,
    },
    '/file-transfer.html': {
      toolId: 'p2p-share',
      title: 'P2P Share',
      description:
        'Share text snippets, links, and files up to 50MB between devices using 6-digit passcodes and scannable QR links.',
      faq: FILE_SHARE_FAQ,
      faqTitle: 'Cross-Device Sharing Explained',
      categoryId: 'security-dev' as const,
      categoryName: 'Security & Dev Tools',
      processingMode: 'Temporary Cloud Relay',
      isLocalOnly: false,
      component: <FileShare />,
      layout: 'split' as const,
    },
    '/domain-text-toolkit.html': {
      toolId: 'domain-text-toolkit',
      title: 'Domain Extractor & Text Toolkit',
      description:
        'Extract domains, full URLs, and emails from text, run multi-line find & replace, and add HTTPS to domain lists locally.',
      faq: DOMAIN_TEXT_TOOLKIT_FAQ,
      faqTitle: 'Domain & Text Toolkit Guide',
      categoryId: 'text-domain' as const,
      categoryName: 'Text & Domain Tools',
      processingMode: 'Runs Locally in Browser',
      isLocalOnly: true,
      component: <DomainTextToolkit />,
      layout: 'split' as const,
    },
    '/email-extractor.html': {
      toolId: 'email-extractor',
      title: 'Free Email Extractor',
      description:
        'Extract valid email addresses from plain text, URLs, and HTML snippets locally, remove duplicates, and export extracted-emails.txt.',
      faq: EMAIL_EXTRACTOR_FAQ,
      faqTitle: 'Email Extractor FAQ',
      categoryId: 'text-domain' as const,
      categoryName: 'Text & Domain Tools',
      processingMode: 'Runs Locally in Browser',
      isLocalOnly: true,
      component: <EmailExtractor />,
      layout: 'split' as const,
    },
  };

  const handleSearchResultSelect = (path: string) => {
    navigate(path);
    setGlobalSearchQuery('');
    setIsSearchModalOpen(false);
  };

  const handleNavSectionClick = (hash: string) => {
    setIsMobileMenuOpen(false);
    setIsQuickAccessOpen(false);
    if (location.pathname === '/') {
      const target = document.getElementById(hash);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }
    navigate(`/#${hash}`);
  };

  const financialTools = TOOLS_CATALOG.filter((t) => t.categoryId === 'financial');
  const securityDevTools = TOOLS_CATALOG.filter((t) => t.categoryId === 'security-dev');
  const textDomainTools = TOOLS_CATALOG.filter((t) => t.categoryId === 'text-domain');

  return (
    <ToastProvider>
    <SeoHead pathname={location.pathname} />
    <div className="min-h-screen flex flex-col bg-white text-[#101B35] font-sans">
      {/* A. Slim Top Announcement Bar */}
      <div className="bg-[#080F35] text-slate-200 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center justify-center sm:justify-between gap-4 text-xs">
          <p className="font-medium truncate">
            <span className="font-semibold text-white">Domain &amp; Text Toolkit</span> — Extract domains, run find &amp; replace, and add HTTPS to domain lists locally.
          </p>
          <Link
            to="/domain-text-toolkit.html"
            className="hidden sm:inline-flex items-center gap-1 font-semibold text-blue-300 hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            <span>Open Toolkit</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* B. Compact Sticky Quick-Access Navigation Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Zone 1: Brand Wordmark */}
          <Link to="/" className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
            <div className="w-8 h-8 rounded-lg bg-[#1765D8] flex items-center justify-center text-white shadow-xs">
              <Sparkles className="w-4 h-4" />
            </div>
            <span className="font-extrabold text-lg tracking-tight text-[#101B35]">
              ToolsList<span className="text-[#1765D8]">.site</span>
            </span>
          </Link>

          {/* Zone 2: Primary Navigation + Quick-Access Dropdown */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-semibold text-[#64748B]">
            <div className="relative" ref={quickAccessRef}>
              <button
                type="button"
                onClick={() => setIsQuickAccessOpen((prev) => !prev)}
                aria-expanded={isQuickAccessOpen}
                aria-haspopup="true"
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isQuickAccessOpen
                    ? 'bg-[#1765D8] text-white'
                    : 'bg-[#F3F6FB] text-[#101B35] hover:bg-blue-50 hover:text-[#1765D8]'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>All Tools</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-150 ${
                    isQuickAccessOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {/* Categorized Quick Access Popover (All 8 Tools) */}
              <AnimatePresence>
                {isQuickAccessOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.15 }}
                    className="absolute left-0 top-full mt-2.5 w-[720px] max-w-[90vw] bg-white rounded-2xl shadow-2xl border border-slate-200 p-5 z-50"
                  >
                    <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
                      <div>
                        <p className="text-xs font-extrabold uppercase tracking-wider text-[#101B35]">
                          Quick Access — All Tools
                        </p>
                        <p className="text-[11px] text-[#64748B]">
                          Jump directly to any utility workspace
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setIsQuickAccessOpen(false);
                          setIsSearchModalOpen(true);
                        }}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F3F6FB] hover:bg-blue-50 text-[11px] font-semibold text-[#1765D8] transition-colors cursor-pointer"
                      >
                        <Search className="w-3 h-3" />
                        <span>Search (Ctrl+K)</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-3 gap-5">
                      {TOOL_CATEGORIES.map((category) => {
                        const catTools = TOOLS_CATALOG.filter(
                          (t) => t.categoryId === category.id
                        );
                        return (
                          <div key={category.id} className="space-y-2">
                            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#64748B] block px-2">
                              {category.label}
                            </span>
                            <div className="space-y-1">
                              {catTools.map((tool) => {
                                const isActive = location.pathname === tool.path;
                                return (
                                  <Link
                                    key={tool.id}
                                    to={tool.path}
                                    onClick={() => setIsQuickAccessOpen(false)}
                                    className={`flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs font-semibold transition-colors ${
                                      isActive
                                        ? 'bg-blue-50 text-[#1765D8]'
                                        : 'text-[#101B35] hover:bg-[#F3F6FB] hover:text-[#1765D8]'
                                    }`}
                                  >
                                    <span className="text-[#1765D8] shrink-0">
                                      {getToolIcon(tool.id, 'w-4 h-4')}
                                    </span>
                                    <span className="truncate">{tool.name}</span>
                                  </Link>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button
              type="button"
              onClick={() => handleNavSectionClick('directory')}
              className="hover:text-[#101B35] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Tools Directory
            </button>
            <button
              type="button"
              onClick={() => handleNavSectionClick('categories')}
              className="hover:text-[#101B35] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Categories
            </button>
            <button
              type="button"
              onClick={() => handleNavSectionClick('privacy-security')}
              className="hover:text-[#101B35] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              About
            </button>
            <Link
              to="/privacy-policy.html"
              className={`hover:text-[#101B35] transition-colors whitespace-nowrap shrink-0 ${
                location.pathname === '/privacy-policy.html' ? 'text-[#1765D8]' : ''
              }`}
            >
              Privacy
            </Link>
          </nav>

          {/* Zone 3: Global Search Trigger + Mobile Actions */}
          <div className="flex items-center gap-2.5 justify-end">
            <button
              type="button"
              onClick={() => setIsSearchModalOpen(true)}
              aria-label="Open global tool search (Ctrl+K)"
              className="hidden sm:flex items-center justify-between gap-3 w-56 xl:w-64 bg-[#F3F6FB] hover:bg-white text-slate-500 hover:text-[#101B35] text-xs sm:text-sm rounded-xl px-3 py-2 border border-slate-200/90 hover:border-[#1765D8]/60 transition-all cursor-pointer"
            >
              <span className="flex items-center gap-2 truncate">
                <Search className="w-4 h-4 text-[#64748B] shrink-0" />
                <span className="truncate">Search tools...</span>
              </span>
              <kbd className="hidden md:inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-white border border-slate-200 text-[10px] font-bold text-[#64748B] shrink-0">
                Ctrl K
              </kbd>
            </button>

            {/* Mobile Single-Tap Search Button */}
            <button
              type="button"
              onClick={() => setIsSearchModalOpen(true)}
              aria-label="Search tools"
              className="sm:hidden p-2 text-[#101B35] bg-[#F3F6FB] hover:bg-blue-50 rounded-xl border border-slate-200 transition-colors shrink-0 cursor-pointer"
            >
              <Search className="w-5 h-5" />
            </button>

            {/* Mobile Hamburger Button */}
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 text-[#101B35] hover:bg-[#F3F6FB] rounded-xl border border-slate-200 transition-colors shrink-0 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Global Smart Search Command Palette Modal (Ctrl+K / Cmd+K) */}
      <AnimatePresence>
        {isSearchModalOpen && (
          <div
            className="fixed inset-0 z-50 flex items-start justify-center pt-12 sm:pt-20 px-4"
            role="dialog"
            aria-modal="true"
            aria-label="Search tools"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              onClick={() => setIsSearchModalOpen(false)}
              className="fixed inset-0 bg-[#080F35]/55 backdrop-blur-xs"
            />
            <motion.div
              initial={{ opacity: 0, y: -12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.98 }}
              transition={{ duration: 0.16 }}
              className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden z-10"
            >
              {/* Search Input Header */}
              <div className="flex items-center gap-3 px-4 sm:px-5 py-3.5 border-b border-slate-200 bg-[#F3F6FB]/60">
                <Search className="w-5 h-5 text-[#1765D8] shrink-0" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={globalSearchQuery}
                  onChange={(e) => setGlobalSearchQuery(e.target.value)}
                  placeholder={`Search all ${TOOLS_CATALOG.length} tools by name, category, or keyword...`}
                  aria-label="Global tool search input"
                  className="w-full bg-transparent text-sm sm:text-base text-[#101B35] placeholder:text-slate-400 focus:outline-none"
                />
                {globalSearchQuery && (
                  <button
                    type="button"
                    onClick={() => setGlobalSearchQuery('')}
                    className="text-xs font-semibold text-[#64748B] hover:text-[#101B35] px-2 py-1 rounded-lg hover:bg-slate-200/60 transition-colors cursor-pointer shrink-0"
                  >
                    Clear
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsSearchModalOpen(false)}
                  aria-label="Close search modal"
                  className="p-1.5 rounded-lg text-[#64748B] hover:text-[#101B35] hover:bg-slate-200/60 transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Grouped Live Results */}
              <div className="max-h-[65vh] overflow-y-auto p-3 sm:p-4 space-y-4">
                {groupedSearchResults.length === 0 ? (
                  <div className="py-10 px-4 text-center space-y-3">
                    <p className="text-sm font-bold text-[#101B35]">
                      No tools matched &ldquo;{globalSearchQuery}&rdquo;
                    </p>
                    <p className="text-xs text-[#64748B]">
                      Try searching by tool name, format, or category (e.g. PayPal, 2FA, QR, domain, HTTPS).
                    </p>
                    <button
                      type="button"
                      onClick={() => setGlobalSearchQuery('')}
                      className="inline-flex items-center px-3.5 py-2 rounded-xl bg-[#1765D8] hover:bg-[#1456ba] text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Show All Tools
                    </button>
                  </div>
                ) : (
                  groupedSearchResults.map((group) => (
                    <div key={group.category.id} className="space-y-1.5">
                      <div className="px-2.5 flex items-center justify-between">
                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#64748B]">
                          {group.category.label}
                        </span>
                        <span className="text-[11px] text-slate-400 tabular-nums">
                          {group.tools.length}
                        </span>
                      </div>
                      <div className="space-y-1">
                        {group.tools.map((tool) => {
                          const starred = isFavorite(tool.id);
                          return (
                            <button
                              key={tool.id}
                              type="button"
                              onClick={() => handleSearchResultSelect(tool.path)}
                              className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-[#F3F6FB] border border-transparent hover:border-slate-200/80 transition-all flex items-center justify-between gap-3 group cursor-pointer"
                            >
                              <div className="flex items-start gap-3 min-w-0">
                                <div className="w-9 h-9 rounded-lg bg-[#F3F6FB] group-hover:bg-white border border-slate-200/80 flex items-center justify-center text-[#1765D8] shrink-0 mt-0.5">
                                  {getToolIcon(tool.id, 'w-4 h-4')}
                                </div>
                                <div className="min-w-0">
                                  <div className="flex items-center gap-2">
                                    <span className="text-xs sm:text-sm font-bold text-[#101B35] group-hover:text-[#1765D8] transition-colors truncate">
                                      {tool.name}
                                    </span>
                                    {starred && (
                                      <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400 shrink-0" />
                                    )}
                                  </div>
                                  <p className="text-xs text-[#64748B] truncate">
                                    {tool.shortDesc}
                                  </p>
                                </div>
                              </div>
                              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#1765D8] group-hover:translate-x-0.5 transition-all shrink-0" />
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Search Footer Hints */}
              <div className="px-4 sm:px-5 py-2.5 bg-[#F3F6FB] border-t border-slate-200/80 flex items-center justify-between text-[11px] text-[#64748B]">
                <span>
                  {totalSearchMatches} of {TOOLS_CATALOG.length} tools shown
                </span>
                <span className="hidden sm:inline">
                  Press <kbd className="px-1.5 py-0.5 bg-white border border-slate-200 rounded text-[10px] font-bold">Esc</kbd> to close
                </span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <div className="relative z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-[#080F35]/40 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 260 }}
              className="fixed inset-y-0 right-0 w-80 max-w-[85vw] bg-white border-l border-slate-200 flex flex-col h-full shadow-2xl"
            >
              <div className="h-16 border-b border-slate-200 px-5 flex items-center justify-between shrink-0">
                <Link
                  to="/"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center gap-2 font-extrabold text-base text-[#101B35]"
                >
                  <div className="w-7 h-7 rounded-lg bg-[#1765D8] flex items-center justify-center text-white">
                    <Sparkles className="w-3.5 h-3.5" />
                  </div>
                  <span>
                    ToolsList<span className="text-[#1765D8]">.site</span>
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() => setIsMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="p-2 text-[#64748B] hover:text-[#101B35] rounded-lg bg-[#F3F6FB]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-6">
                <button
                  type="button"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    setIsSearchModalOpen(true);
                  }}
                  className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-[#F3F6FB] border border-slate-200 text-xs font-semibold text-[#64748B] hover:text-[#101B35] cursor-pointer"
                >
                  <Search className="w-4 h-4 text-[#1765D8]" />
                  <span>Quick Search All Tools...</span>
                </button>

                <div className="space-y-1">
                  <button
                    type="button"
                    onClick={() => handleNavSectionClick('directory')}
                    className="w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-[#101B35] hover:bg-[#F3F6FB] cursor-pointer"
                  >
                    Tools Directory
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNavSectionClick('categories')}
                    className="w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-[#101B35] hover:bg-[#F3F6FB] cursor-pointer"
                  >
                    Categories
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNavSectionClick('privacy-security')}
                    className="w-full text-left px-3 py-2 rounded-lg text-sm font-semibold text-[#101B35] hover:bg-[#F3F6FB] cursor-pointer"
                  >
                    About &amp; Privacy
                  </button>
                </div>

                {TOOL_CATEGORIES.map((category) => {
                  const catTools = TOOLS_CATALOG.filter((t) => t.categoryId === category.id);
                  return (
                    <div key={category.id} className="space-y-1.5">
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#64748B] px-3 block">
                        {category.label}
                      </span>
                      <div className="space-y-1">
                        {catTools.map((tool) => {
                          const isActive = location.pathname === tool.path;
                          return (
                            <Link
                              key={tool.path}
                              to={tool.path}
                              onClick={() => setIsMobileMenuOpen(false)}
                              className={`flex items-center gap-3 px-3 py-2.5 text-xs font-semibold rounded-xl transition-colors ${
                                isActive
                                  ? 'bg-blue-50 text-[#1765D8]'
                                  : 'text-[#101B35] hover:bg-[#F3F6FB]'
                              }`}
                            >
                              <span className="text-[#1765D8] shrink-0">
                                {getToolIcon(tool.id, 'w-4 h-4')}
                              </span>
                              <span className="truncate">{tool.name}</span>
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}

                <div className="space-y-1.5 pt-2 border-t border-slate-100">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#64748B] px-3 block">
                    Legal
                  </span>
                  <Link
                    to="/privacy-policy.html"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="block px-3 py-2 text-xs font-semibold text-[#64748B] hover:text-[#101B35] rounded-lg hover:bg-[#F3F6FB]"
                  >
                    Privacy Policy
                  </Link>
                  <Link
                    to="/terms-of-service.html"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="block px-3 py-2 text-xs font-semibold text-[#64748B] hover:text-[#101B35] rounded-lg hover:bg-[#F3F6FB]"
                  >
                    Terms of Service
                  </Link>
                </div>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Page Content */}
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route
            path="/privacy-policy.html"
            element={
              <div className="bg-[#F3F6FB] min-h-[70vh] py-10 px-4">
                <div className="max-w-4xl mx-auto bg-white border border-slate-200 rounded-2xl shadow-xs">
                  <PrivacyPolicy />
                </div>
              </div>
            }
          />
          <Route
            path="/terms-of-service.html"
            element={
              <div className="bg-[#F3F6FB] min-h-[70vh] py-10 px-4">
                <div className="max-w-4xl mx-auto bg-white border border-slate-200 rounded-2xl shadow-xs">
                  <TermsOfService />
                </div>
              </div>
            }
          />

          {Object.entries(toolContent).map(([path, data]) => {
            const seoGuide = SEO_ROUTES[path]?.guide;
            return (
              <Route
                key={path}
                path={path}
                element={
                  <ToolPageLayout
                    wide={data.layout === 'wide'}
                    header={
                      <ToolHeader
                        toolId={data.toolId}
                        title={data.title}
                        description={data.description}
                        categoryId={data.categoryId}
                        categoryName={data.categoryName}
                        processingMode={data.processingMode}
                        isLocalOnly={data.isLocalOnly}
                        currentPath={location.pathname}
                      />
                    }
                    guideSection={seoGuide ? <ToolSeoGuideSection guide={seoGuide} /> : undefined}
                    faqSection={<FAQ items={data.faq} title={data.faqTitle} />}
                  >
                    <Suspense
                      fallback={
                        <div className="py-16 text-center text-sm font-medium text-[#64748B]">
                          Loading {data.title}...
                        </div>
                      }
                    >
                      {data.component}
                    </Suspense>
                  </ToolPageLayout>
                }
              />
            );
          })}
          <Route path="*" element={<Home />} />
        </Routes>
      </main>

      {/* J. Multi-Column SaaS Footer */}
      <footer className="bg-[#080F35] text-slate-300 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
            {/* Brand & Description */}
            <div className="lg:col-span-4 space-y-4">
              <Link to="/" className="inline-flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#1765D8] flex items-center justify-center text-white">
                  <Sparkles className="w-4 h-4" />
                </div>
                <span className="font-extrabold text-lg tracking-tight text-white">
                  ToolsList<span className="text-blue-400">.site</span>
                </span>
              </Link>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-sm">
                Free, fast, browser-based utilities for financial calculations, domain management, text processing, and developer security—with no registration required.
              </p>
            </div>

            {/* Financial Tools */}
            <div className="lg:col-span-3 space-y-3.5">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-white">
                Financial Tools
              </h4>
              <ul className="space-y-2.5 text-xs font-medium text-slate-400">
                {financialTools.map((tool) => (
                  <li key={tool.path}>
                    <Link to={tool.path} className="hover:text-white transition-colors">
                      {tool.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Security & Dev Tools */}
            <div className="lg:col-span-3 space-y-3.5">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-white">
                Security &amp; Dev Tools
              </h4>
              <ul className="space-y-2.5 text-xs font-medium text-slate-400">
                {securityDevTools.map((tool) => (
                  <li key={tool.path}>
                    <Link to={tool.path} className="hover:text-white transition-colors">
                      {tool.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Text & Domain Tools + Legal */}
            <div className="lg:col-span-2 space-y-6">
              <div className="space-y-3.5">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-white">
                  Text &amp; Domain Tools
                </h4>
                <ul className="space-y-2.5 text-xs font-medium text-slate-400">
                  {textDomainTools.map((tool) => (
                    <li key={tool.path}>
                      <Link to={tool.path} className="hover:text-white transition-colors">
                        {tool.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-3">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-white">
                  Legal
                </h4>
                <ul className="space-y-2 text-xs font-medium text-slate-400">
                  <li>
                    <Link to="/privacy-policy.html" className="hover:text-white transition-colors">
                      Privacy Policy
                    </Link>
                  </li>
                  <li>
                    <Link to="/terms-of-service.html" className="hover:text-white transition-colors">
                      Terms of Service
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
            <p>© 2026 ToolsList.site by Abdelghafour Sabri. All rights reserved.</p>
            <p className="text-slate-400">Free Online Tools Directory</p>
          </div>
        </div>
      </footer>
    </div>
    </ToastProvider>
  );
}
