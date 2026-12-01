/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion, AnimatePresence } from 'motion/react';
import { 
  Menu, 
  X, 
  ShieldCheck, 
  Zap, 
  CreditCard, 
  ArrowRightLeft,
  Lock,
  Send,
  Search,
  Globe,
  BookOpen,
  Info,
  LayoutGrid,
  Sparkles,
  Link2,
  FileText,
  Layers
} from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import Calculator from './components/Calculator';
import CashPlusCalculator from './components/CashPlusCalculator';
import CurrencyConverter from './components/CurrencyConverter';
import BinGenerator from './components/BinGenerator';
import Authenticator from './components/Authenticator';
import FileShare from './components/FileShare';
import TextExtractor from './components/TextExtractor';
import DomainTextToolkit from './components/DomainTextToolkit';
import Home from './components/Home';
import PrivacyPolicy from './components/PrivacyPolicy';
import TermsOfService from './components/TermsOfService';
import FAQ from './components/FAQ';
import { FAQ_ITEMS, CASH_PLUS_FAQ, CURRENCY_FAQ, BIN_GENERATOR_FAQ, AUTHENTICATOR_FAQ, FILE_SHARE_FAQ, TEXT_EXTRACTOR_FAQ, DOMAIN_TEXT_TOOLKIT_FAQ } from './constants';

export default function App() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  
  const location = useLocation();
  const navigate = useNavigate();

  // Scroll to top on route change
  useEffect(() => {
    const mainEl = document.getElementById('main-content-scroll');
    if (mainEl) {
      mainEl.scrollTo(0, 0);
    }
    setIsMobileMenuOpen(false);
    setSearchQuery('');
    setShowSuggestions(false);
  }, [location]);

  // Handle click outside search suggestion overlay
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const financialLinks = [
    { name: 'PayPal Fee Calculator', path: '/paypal-fee-calculator.html', icon: <CreditCard className="w-4 h-4" /> },
    { name: 'Cash Plus FEE Calculator', path: '/cash-plus-calculator.html', icon: <Send className="w-4 h-4" /> },
    { name: 'Currency Exchange', path: '/currency-converter.html', icon: <Globe className="w-4 h-4" /> },
  ];

  const devSecurityLinks = [
    { name: 'BIN Generator', path: '/bin-generator.html', icon: <Zap className="w-4 h-4" /> },
    { name: '2FA Authenticator', path: '/2fa-authenticator.html', icon: <Lock className="w-4 h-4" /> },
    { name: 'P2P Share', path: '/file-transfer.html', icon: <ArrowRightLeft className="w-4 h-4" /> },
    { name: 'Text Extractor & Replace', path: '/text-extractor.html', icon: <FileText className="w-4 h-4" /> },
  ];

  const textDomainLinks = [
    { name: 'Domain & Text Toolkit', path: '/domain-text-toolkit.html', icon: <Layers className="w-4 h-4" /> },
  ];

  const legalLinks = [
    { name: 'Privacy Policy', path: '/privacy-policy.html', icon: <Info className="w-4 h-4" /> },
    { name: 'Terms of Service', path: '/terms-of-service.html', icon: <BookOpen className="w-4 h-4" /> },
  ];

  const searchSuggestions = [
    { name: 'PayPal Fee Calculator', path: '/paypal-fee-calculator.html', desc: 'Calculate transaction merchant & recipient fees', category: 'Financial Tools' },
    { name: 'Cash Plus FEE Calculator', path: '/cash-plus-calculator.html', desc: 'Transfer fee pricing lookup for Cash Plus Morocco', category: 'Financial Tools' },
    { name: 'Currency Converter Rates', path: '/currency-converter.html', desc: 'Moroccan Dirham (MAD) live exchange rate updates', category: 'Financial Tools' },
    { name: 'BIN Sandbox Generator', path: '/bin-generator.html', desc: 'Luhn algorithmic numbers for web sandboxing tests', category: 'Security & Dev' },
    { name: '2FA TOTP Token Authenticator', path: '/2fa-authenticator.html', desc: 'Generate high-security TOTP codes locally only', category: 'Security & Dev' },
    { name: 'P2P Share', path: '/file-transfer.html', desc: 'Instant direct text and file sharing between devices', category: 'Security & Dev' },
    { name: 'Text Extractor & Replace', path: '/text-extractor.html', desc: 'Extract domains, emails, URLs from raw text and do fast find & replace operations with undo/redo', category: 'Security & Dev' },
    { name: 'Domain & Text Toolkit', path: '/domain-text-toolkit.html', desc: 'Unified workspace to extract, clean, validate domains, deduplicate, sort, find & replace, and export TXT', category: 'Text & Domain Tools' },
    { name: 'Privacy Guidelines Policy', path: '/privacy-policy.html', desc: 'In-browser data standards and tracking statement', category: 'Information' },
    { name: 'Terms of Use Guidelines', path: '/terms-of-service.html', desc: 'Usage restrictions and browser execution bounds', category: 'Information' },
  ];

  const filteredSuggestions = searchQuery.trim() === ''
    ? []
    : searchSuggestions.filter(item => 
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.desc.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.category.toLowerCase().includes(searchQuery.toLowerCase())
      );

  const toolContent = {
    '/paypal-fee-calculator.html': {
      title: <>PayPal Fee <span className="text-purple-600 italic">Calculator</span></>,
      description: "Easily calculate your PayPal transaction fees with our free calculator. Find out exactly how much you will receive and how much you should ask for.",
      faq: FAQ_ITEMS,
      faqTitle: "PayPal Fees Explained",
      badge: "Precise Calculations",
      component: <Calculator />
    },
    '/cash-plus-calculator.html': {
      title: <>Cash Plus FEE <span className="text-purple-600 italic">Calculator</span></>,
      description: "Calculate national transfer fees for Cash Plus Morocco instantly. Know exactly how much the sender pays and the recipient gets.",
      faq: CASH_PLUS_FAQ,
      faqTitle: "Cash Plus Help Center",
      badge: "Morocco Internal Rates",
      component: <CashPlusCalculator />
    },
    '/currency-converter.html': {
      title: <>MAD Currency <span className="text-purple-600 italic">Converter</span></>,
      description: "Get live exchange rates for Moroccan Dirham (MAD). Convert USD, EUR, and more to MAD instantly.",
      faq: CURRENCY_FAQ,
      faqTitle: "Currency Exchange Rates",
      badge: "Live Market Data",
      component: <CurrencyConverter />
    },
    '/bin-generator.html': {
      title: <>BIN <span className="text-purple-600 italic">Generator</span></>,
      description: "Generate valid dummy credit card numbers for UI/UX testing. Supports Luhn algorithm validation, custom BINs, and multiple formats.",
      faq: BIN_GENERATOR_FAQ,
      faqTitle: "BIN Generator FAQ",
      badge: "⚡ SANDBOX TESTING ONLY",
      component: <BinGenerator />
    },
    '/2fa-authenticator.html': {
      title: <>2FA <span className="text-purple-600 italic">Authenticator</span></>,
      description: "Generate secure 2FA authentication codes (TOTP) locally in your browser. Compatible with Google, GitHub, and major services.",
      faq: AUTHENTICATOR_FAQ,
      faqTitle: "Authenticator Help Center",
      badge: "Private & Secure",
      component: <Authenticator />
    },
    '/file-transfer.html': {
      title: <>P2P <span className="text-purple-600 italic">Share</span></>,
      description: "Instantly share text snippets, code blocks, URLs, and files directly between your phone, computer, and other devices.",
      faq: FILE_SHARE_FAQ,
      faqTitle: "Cross-Device Sharing Explained",
      badge: "Real-time P2P Syncing",
      component: <FileShare />
    },
    '/text-extractor.html': {
      title: <>Text Extractor & <span className="text-purple-600 italic">Replace</span></>,
      description: "Extract domains, full URLs, and emails instantly from raw text, and perform powerful, smart find-and-replace actions entirely client-side.",
      faq: TEXT_EXTRACTOR_FAQ,
      faqTitle: "Text Extractor & Replace Help",
      badge: "100% SECURE CLIENT-SIDE UTILITY",
      component: <TextExtractor />,
      layout: 'split' as const,
    },
    '/domain-text-toolkit.html': {
      title: <>Domain & Text <span className="text-purple-600 italic">Toolkit</span></>,
      description: "Unified browser workspace to extract domains, URLs, and emails, clean and validate domain lists, deduplicate, sort, run find & replace, and export results as TXT.",
      faq: DOMAIN_TEXT_TOOLKIT_FAQ,
      faqTitle: "Domain & Text Toolkit Guide",
      badge: "TEXT & DOMAIN TOOLS",
      component: <DomainTextToolkit />,
      layout: 'wide' as const,
    }
  };

  const handleSuggestionClick = (path: string) => {
    navigate(path);
    setSearchQuery('');
    setShowSuggestions(false);
  };

  return (
    <div className="flex h-screen w-full bg-gray-50 text-gray-900 font-sans overflow-hidden">
      
      {/* 1. Sidebar - Left Side - Desktop view */}
      <aside className="hidden lg:flex flex-col w-64 bg-white border-r border-gray-200 h-screen overflow-hidden shrink-0">
        {/* Brand Area */}
        <div className="h-16 border-b border-gray-200 px-6 flex items-center gap-2 px-6 shrink-0">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-purple-600 flex items-center justify-center text-white shadow-md shadow-purple-100">
              <Sparkles className="w-4 h-4" />
            </div>
            <span className="font-extrabold text-lg text-purple-600 tracking-tight">
              tollslist<span className="text-gray-400 font-semibold">.site</span>
            </span>
          </Link>
        </div>

        {/* Scrollable Nav Area */}
        <div className="flex-1 overflow-y-auto px-4 py-6 space-y-7">
          {/* General Navigation link */}
          <div className="space-y-1">
            <Link 
              to="/" 
              className={`flex items-center gap-3 px-3 py-2 text-xs font-semibold rounded-lg transition-colors ${
                location.pathname === '/' 
                ? 'bg-purple-50 text-purple-600' 
                : 'text-gray-600 hover:bg-gray-100 hover:text-purple-600'
              }`}
            >
              <LayoutGrid className="w-4 h-4 shrink-0" />
              <span>Tools Directory</span>
            </Link>
          </div>

          {/* Group 1: Financial Tools */}
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider px-3 block">
              Financial Tools
            </span>
            <div className="space-y-1 mt-2">
              {financialLinks.map((link) => {
                const isActive = location.pathname === link.path;
                return (
                  <Link 
                    key={link.path}
                    to={link.path}
                    className={`flex items-center gap-3 px-3 py-2 text-xs font-semibold rounded-lg transition-colors ${
                      isActive 
                      ? 'bg-purple-50 text-purple-600' 
                      : 'text-gray-600 hover:bg-gray-100 hover:text-purple-600'
                    }`}
                  >
                    <span className="shrink-0">{link.icon}</span>
                    <span className="truncate">{link.name}</span>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Group 2: Security & Dev Tools */}
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider px-3 block">
              Security & Dev
            </span>
            <div className="space-y-1 mt-2">
              {devSecurityLinks.map((link) => {
                const isActive = location.pathname === link.path;
                return (
                  <Link 
                    key={link.path}
                    to={link.path}
                    className={`flex items-center gap-3 px-3 py-2 text-xs font-semibold rounded-lg transition-colors ${
                      isActive 
                      ? 'bg-purple-50 text-purple-600' 
                      : 'text-gray-600 hover:bg-gray-100 hover:text-purple-600'
                    }`}
                  >
                    <span className="shrink-0">{link.icon}</span>
                    <span className="truncate">{link.name}</span>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Group 3: Text & Domain Tools */}
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider px-3 block">
              TEXT & DOMAIN TOOLS
            </span>
            <div className="space-y-1 mt-2">
              {textDomainLinks.map((link) => {
                const isActive = location.pathname === link.path;
                return (
                  <Link 
                    key={link.path}
                    to={link.path}
                    className={`flex items-center gap-3 px-3 py-2 text-xs font-semibold rounded-lg transition-colors ${
                      isActive 
                      ? 'bg-purple-50 text-purple-600' 
                      : 'text-gray-600 hover:bg-gray-100 hover:text-purple-600'
                    }`}
                  >
                    <span className="shrink-0">{link.icon}</span>
                    <span className="truncate">{link.name}</span>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Group 4: Legal reference links */}
          <div className="space-y-1">
            <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider px-3 block">
              Legal Info
            </span>
            <div className="space-y-1 mt-2">
              {legalLinks.map((link) => {
                const isActive = location.pathname === link.path;
                return (
                  <Link 
                    key={link.path}
                    to={link.path}
                    className={`flex items-center gap-3 px-3 py-2 text-xs font-semibold rounded-lg transition-colors ${
                      isActive 
                      ? 'bg-purple-50 text-purple-600' 
                      : 'text-gray-600 hover:bg-gray-100 hover:text-purple-600'
                    }`}
                  >
                    <span className="shrink-0">{link.icon}</span>
                    <span className="truncate">{link.name}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>

        {/* Sidebar Footer Details */}
        <div className="p-4 border-t border-gray-100 shrink-0 text-center">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
            tollslist.site
          </p>
          <p className="text-[8px] text-gray-400 mt-1">
            Browser execution sandbox
          </p>
        </div>
      </aside>

      {/* Responsive mobile sidebar container - offcanvas drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <div className="relative z-50 lg:hidden">
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/20 backdrop-blur-xs" 
            />

            {/* Content panel */}
            <motion.aside 
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              className="fixed inset-y-0 left-0 w-64 bg-white border-r border-gray-200 flex flex-col h-full shadow-2xl"
            >
              <div className="h-16 border-b border-gray-200 px-5 flex items-center justify-between shrink-0">
                <Link to="/" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-purple-600 flex items-center justify-center text-white">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <span className="font-extrabold text-base text-purple-600">tollslist.site</span>
                </Link>
                <button 
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-1.5 text-gray-400 hover:text-purple-600 rounded-lg bg-gray-50 border border-gray-100"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Mobile Drawer Links */}
              <div className="flex-1 overflow-y-auto px-4 py-5 space-y-6">
                <Link 
                  to="/" 
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2 text-xs font-semibold rounded-lg ${
                    location.pathname === '/' ? 'bg-purple-50 text-purple-600' : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <LayoutGrid className="w-4 h-4" />
                  <span>Tools Directory</span>
                </Link>

                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider px-3 block">Financial Tools</span>
                  <div className="space-y-1 mt-1.5">
                    {financialLinks.map((link) => (
                      <Link 
                        key={link.path}
                        to={link.path}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className={`flex items-center gap-3 px-3 py-2 text-xs font-semibold rounded-lg ${
                          location.pathname === link.path ? 'bg-purple-50 text-purple-600' : 'text-gray-600 hover:bg-gray-100'
                        }`}
                      >
                        {link.icon}
                        <span className="truncate">{link.name}</span>
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider px-3 block">Security & Dev</span>
                  <div className="space-y-1 mt-1.5">
                    {devSecurityLinks.map((link) => (
                      <Link 
                        key={link.path}
                        to={link.path}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className={`flex items-center gap-3 px-3 py-2 text-xs font-semibold rounded-lg ${
                          location.pathname === link.path ? 'bg-purple-50 text-purple-600' : 'text-gray-600 hover:bg-gray-100'
                        }`}
                      >
                        {link.icon}
                        <span className="truncate">{link.name}</span>
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider px-3 block">TEXT & DOMAIN TOOLS</span>
                  <div className="space-y-1 mt-1.5">
                    {textDomainLinks.map((link) => (
                      <Link 
                        key={link.path}
                        to={link.path}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className={`flex items-center gap-3 px-3 py-2 text-xs font-semibold rounded-lg ${
                          location.pathname === link.path ? 'bg-purple-50 text-purple-600' : 'text-gray-600 hover:bg-gray-100'
                        }`}
                      >
                        {link.icon}
                        <span className="truncate">{link.name}</span>
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider px-3 block">Legal & Rules</span>
                  <div className="space-y-1 mt-1.5">
                    {legalLinks.map((link) => (
                      <Link 
                        key={link.path}
                        to={link.path}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className={`flex items-center gap-3 px-3 py-2 text-xs font-semibold rounded-lg ${
                          location.pathname === link.path ? 'bg-purple-50 text-purple-600' : 'text-gray-600 hover:bg-gray-100'
                        }`}
                      >
                        {link.icon}
                        <span className="truncate">{link.name}</span>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* 2. Main content area - Right space */}
      <section className="flex-1 flex flex-col h-screen overflow-hidden bg-gray-50 relative">
        
        {/* Header toolbar */}
        <header className="h-16 bg-white border-b border-gray-200 px-6 flex items-center justify-between shrink-0 z-30">
          
          <div className="flex items-center gap-3 flex-1 max-w-lg">
            {/* Mobile menu burger button */}
            <button 
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden p-2 text-gray-500 hover:text-purple-600 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Smart Universal Search Bar */}
            <div className="relative w-full" ref={searchRef}>
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setShowSuggestions(true);
                  }}
                  onFocus={() => setShowSuggestions(true)}
                  placeholder="Search tools & documentation..." 
                  className="w-full bg-gray-1200 bg-gray-100 text-gray-800 placeholder-gray-400 text-xs rounded-full pl-10 pr-4 py-2 border border-transparent focus:outline-hidden focus:bg-white focus:border-purple-300 focus:ring-4 focus:ring-purple-100 transition-all outline-hidden"
                />
                {searchQuery && (
                  <button 
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-gray-400 hover:text-purple-600 font-bold"
                  >
                    Clear
                  </button>
                )}
              </div>

              {/* Suggestions dropdown card */}
              <AnimatePresence>
                {showSuggestions && (searchQuery.trim() !== '') && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute left-0 right-0 top-full mt-2 bg-white rounded-xl shadow-xl border border-gray-200 max-h-80 overflow-y-auto py-2 z-50 text-left"
                  >
                    <div className="px-3 py-1 text-[10px] font-bold text-gray-400 uppercase tracking-widest border-b border-gray-100 mb-1">
                      Refined Search Suggestions
                    </div>
                    {filteredSuggestions.length === 0 ? (
                      <p className="px-4 py-4 text-xs text-gray-400 font-medium italic">
                        No matches found for "{searchQuery}"
                      </p>
                    ) : (
                      filteredSuggestions.map((item, id) => (
                        <button
                          key={id}
                          onClick={() => handleSuggestionClick(item.path)}
                          className="w-full text-left px-4 py-2.5 hover:bg-purple-50 transition-colors flex flex-col group border-b border-gray-50 last:border-0"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-gray-900 group-hover:text-purple-600 transition-colors">
                              {item.name}
                            </span>
                            <span className="text-[9px] bg-purple-100/60 text-purple-600 px-2 py-0.5 rounded-full font-black uppercase tracking-wider">
                              {item.category}
                            </span>
                          </div>
                          <p className="text-[10.5px] text-gray-400 font-medium truncate mt-0.5">
                            {item.desc}
                          </p>
                        </button>
                      ))
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-flex items-center gap-1.5 bg-green-50 text-green-700 text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full border border-green-100">
              <span className="w-1.5 h-1.5 bg-green-600 rounded-full animate-ping"></span>
              Live & Secure
            </span>
          </div>
        </header>

        {/* Scrollable interior layout wrapper */}
        <main 
          id="main-content-scroll"
          className="flex-1 overflow-y-auto h-[calc(100vh-4rem)] p-4 md:p-8 flex flex-col justify-between"
        >
          {/* Main workspace cards routing */}
          <div className="max-w-6xl w-full mx-auto py-4">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/privacy-policy.html" element={<PrivacyPolicy />} />
              <Route path="/terms-of-service.html" element={<TermsOfService />} />
              
              {Object.entries(toolContent).map(([path, data]) => {
                const isWide = 'layout' in data && data.layout === 'wide';
                return (
                  <Route 
                    key={path} 
                    path={path} 
                    element={
                      <div className="space-y-12 animate-fade-in">
                        {isWide ? (
                          <motion.div
                            key={location.pathname}
                            className="space-y-6"
                            initial={{ opacity: 0, scale: 0.99 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.3 }}
                          >
                            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                              <div className="space-y-3 max-w-2xl">
                                <div className="inline-flex items-center gap-1.5 bg-purple-50 text-purple-600 text-[10px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest border border-purple-100/40">
                                  <Zap className="w-3.5 h-3.5" /> {data.badge}
                                </div>
                                <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 tracking-tight leading-tight">
                                  {data.title}
                                </h1>
                                <p className="text-sm text-gray-500 font-medium leading-relaxed">
                                  {data.description}
                                </p>
                              </div>
                            </div>

                            <div className="bg-white border border-gray-200 rounded-2xl shadow-xs p-5 md:p-6">
                              {data.component}
                            </div>
                          </motion.div>
                        ) : (
                          <motion.div 
                            key={location.pathname}
                            className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start"
                            initial={{ opacity: 0, scale: 0.98 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.3 }}
                          >
                            <div className="lg:col-span-5 space-y-6 lg:pt-4">
                              <div className="inline-flex items-center gap-1.5 bg-purple-50 text-purple-600 text-[10px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest border border-purple-100/40">
                                <Zap className="w-3.5 h-3.5" /> {data.badge}
                              </div>
                              
                              <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 tracking-tight leading-tight">
                                {data.title}
                              </h1>
                              
                              <p className="text-sm text-gray-500 font-medium leading-relaxed">
                                {data.description}
                              </p>
                              
                              <div className="flex items-center gap-4 pt-2">
                                <div className="flex -space-x-2">
                                  {[1, 2].map(i => (
                                    <div key={i} className="w-8 h-8 rounded-full border border-white bg-purple-100/50 flex items-center justify-center text-[9px] font-bold text-purple-500">
                                      {path === '/bin-generator.html' ? 'DEV' : 'JS'}
                                    </div>
                                  ))}
                                </div>
                                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                                  Trusted by millions globally
                                </p>
                              </div>
                            </div>

                            {/* Interactive custom state tool view rendering */}
                            <div className="lg:col-span-7 bg-white border border-gray-200 rounded-2xl shadow-xs p-6">
                              {data.component}
                            </div>
                          </motion.div>
                        )}
                        
                        {/* FAQ associated content listing section */}
                        <div className="pt-10 border-t border-gray-200">
                          <FAQ items={data.faq} title={data.faqTitle} />
                        </div>
                      </div>
                    } 
                  />
                );
              })}
            </Routes>
          </div>

          {/* 5. Footer area under main layout scroll container */}
          <footer className="border-t border-gray-200 mt-16 pt-10 pb-6 w-full max-w-6xl mx-auto shrink-0">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 mb-10 text-left">
              <div className="md:col-span-5 space-y-4">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 bg-purple-600 rounded-lg flex items-center justify-center">
                    <Sparkles className="w-4 h-4 text-white" />
                  </div>
                  <span className="font-extrabold text-base tracking-tight text-purple-600">
                    tollslist<span className="text-gray-400 font-semibold">.site</span>
                  </span>
                </div>
                <p className="text-xs text-gray-400 leading-relaxed font-medium">
                  tollslist.site provides free, premium browser tools focused on transaction fees, secure TOTP codes, list conversions, and developer test scripts for general public usage.
                </p>
              </div>

              {/* Company links */}
              <div className="md:col-span-3 space-y-3">
                <h4 className="text-[10px] font-black uppercase tracking-wider text-gray-400">Navigation</h4>
                <ul className="space-y-2 text-xs font-semibold text-gray-500">
                  <li><Link to="/" className="hover:text-purple-600 transition-colors">View All Tools</Link></li>
                  <li><a href="mailto:privacy@tollslist.site" className="hover:text-purple-600 transition-colors">Contact Support</a></li>
                </ul>
              </div>

              {/* Legal Reference links */}
              <div className="md:col-span-4 space-y-3">
                <h4 className="text-[10px] font-black uppercase tracking-wider text-gray-400 font-bold">Safe Execution Bounds</h4>
                <ul className="space-y-2 text-xs font-semibold text-gray-500">
                  <li><Link to="/privacy-policy.html" className="hover:text-purple-600 transition-colors">Privacy & Data Protections</Link></li>
                  <li><Link to="/terms-of-service.html" className="hover:text-purple-600 transition-colors">Terms and Code Safety Rules</Link></li>
                </ul>
              </div>
            </div>

            <div className="pt-6 border-t border-gray-200/60 flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="text-[9px] font-bold text-gray-400 uppercase tracking-widest text-center md:text-left">
                © 2026 tollslist.site by Abdelghafour Sabri. All rights reserved.
              </div>
              <div className="flex items-center gap-6 text-[9px] font-bold text-gray-400 uppercase tracking-widest">
                <span className="text-green-600">● 100% Secure SSL</span>
              </div>
            </div>
          </footer>

        </main>
      </section>

    </div>
  );
}
