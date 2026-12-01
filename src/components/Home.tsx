import React from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { CreditCard, ShieldCheck, HelpCircle, Layers } from 'lucide-react';

export default function Home() {
  return (
    <div className="space-y-10">
      {/* Hero Section */}
      <section className="text-center space-y-4 py-8 md:py-12">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="space-y-3"
        >
          <div className="inline-flex items-center gap-1.5 bg-purple-50 text-purple-600 text-[10px] font-black px-4 py-1.5 rounded-full uppercase tracking-wider border border-purple-100/30">
            <span className="w-1.5 h-1.5 bg-purple-600 rounded-full animate-pulse"></span>
            100% Client-Side Processing
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 tracking-tight">
            Free Online Tools for Everyone
          </h1>
          <p className="text-sm md:text-base text-gray-500 max-w-xl mx-auto font-medium leading-relaxed">
            All tools perform heavy computations right inside your browser. No registration required, absolute data privacy guaranteed.
          </p>
        </motion.div>
      </section>

      {/* Directory Categories Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 px-4 md:px-8 pb-12">
        {/* Category Card 1 */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.05 }}
          className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
        >
          <div>
            <div className="w-10 h-10 bg-purple-50 rounded-lg flex items-center justify-center text-purple-600 mb-4 border border-purple-100">
              <CreditCard className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Financial Tools</h3>
            <p className="text-xs text-gray-500 mb-6 leading-relaxed">
              Calculate transaction service fees, exchange rates, and money transfer costs instantly.
            </p>
            <ul className="space-y-3.5 text-xs text-gray-600 font-medium">
              <li className="flex items-center gap-2 group">
                <span className="w-1.5 h-1.5 rounded-full bg-purple-200 group-hover:bg-purple-600 transition-colors shrink-0"></span>
                <Link to="/paypal-fee-calculator.html" className="group-hover:text-purple-600 transition-colors">
                  PayPal Fee Calculator
                </Link>
              </li>
              <li className="flex items-center gap-2 group">
                <span className="w-1.5 h-1.5 rounded-full bg-purple-200 group-hover:bg-purple-600 transition-colors shrink-0"></span>
                <Link to="/cash-plus-calculator.html" className="group-hover:text-purple-600 transition-colors">
                  Cash Plus FEE Calculator
                </Link>
              </li>
              <li className="flex items-center gap-2 group">
                <span className="w-1.5 h-1.5 rounded-full bg-purple-200 group-hover:bg-purple-600 transition-colors shrink-0"></span>
                <Link to="/currency-converter.html" className="group-hover:text-purple-600 transition-colors">
                  Currency Exchange Rate
                </Link>
              </li>
            </ul>
          </div>
          <div className="mt-8 pt-4 border-t border-gray-100">
            <span className="text-[10px] font-bold uppercase tracking-wider text-purple-600 flex items-center gap-1">
              3 Calculators available
            </span>
          </div>
        </motion.div>

        {/* Category Card 2 */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
        >
          <div>
            <div className="w-10 h-10 bg-purple-50 rounded-lg flex items-center justify-center text-purple-600 mb-4 border border-purple-100">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Security & Dev Tools</h3>
            <p className="text-xs text-gray-500 mb-6 leading-relaxed">
              Generate mock sandbox cards with Luhn-algorithm or manage and view custom private 2FA codes local-only.
            </p>
            <ul className="space-y-3.5 text-xs text-gray-600 font-medium">
              <li className="flex items-center gap-2 group">
                <span className="w-1.5 h-1.5 rounded-full bg-purple-200 group-hover:bg-purple-600 transition-colors shrink-0"></span>
                <Link to="/bin-generator.html" className="group-hover:text-purple-600 transition-colors">
                  BIN Generator
                </Link>
              </li>
              <li className="flex items-center gap-2 group">
                <span className="w-1.5 h-1.5 rounded-full bg-purple-200 group-hover:bg-purple-600 transition-colors shrink-0"></span>
                <Link to="/2fa-authenticator.html" className="group-hover:text-purple-600 transition-colors">
                  2FA Authenticator TOTP
                </Link>
              </li>
              <li className="flex items-center gap-2 group">
                <span className="w-1.5 h-1.5 rounded-full bg-purple-200 group-hover:bg-purple-600 transition-colors shrink-0"></span>
                <Link to="/file-transfer.html" className="group-hover:text-purple-600 transition-colors">
                  P2P Share
                </Link>
              </li>
              <li className="flex items-center gap-2 group">
                <span className="w-1.5 h-1.5 rounded-full bg-purple-200 group-hover:bg-purple-600 transition-colors shrink-0"></span>
                <Link to="/text-extractor.html" className="group-hover:text-purple-600 transition-colors">
                  Text Extractor & Replace
                </Link>
              </li>
            </ul>
          </div>
          <div className="mt-8 pt-4 border-t border-gray-100">
            <span className="text-[10px] font-bold uppercase tracking-wider text-purple-600 flex items-center gap-1">
              4 Dev & Security tools available
            </span>
          </div>
        </motion.div>

        {/* Category Card 3: Text & Domain Tools */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.12 }}
          className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
        >
          <div>
            <div className="w-10 h-10 bg-purple-50 rounded-lg flex items-center justify-center text-purple-600 mb-4 border border-purple-100">
              <Layers className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Text & Domain Tools</h3>
            <p className="text-xs text-gray-500 mb-6 leading-relaxed">
              Extract domains, URLs, and emails, clean and validate domain lists, deduplicate, sort, find & replace, and export results as TXT.
            </p>
            <ul className="space-y-3.5 text-xs text-gray-600 font-medium">
              <li className="flex items-center gap-2 group">
                <span className="w-1.5 h-1.5 rounded-full bg-purple-200 group-hover:bg-purple-600 transition-colors shrink-0"></span>
                <Link to="/domain-text-toolkit.html" className="group-hover:text-purple-600 transition-colors font-semibold">
                  Domain & Text Toolkit
                </Link>
              </li>
              <li className="flex items-center gap-2 group">
                <span className="w-1.5 h-1.5 rounded-full bg-purple-200 group-hover:bg-purple-600 transition-colors shrink-0"></span>
                <Link to="/text-extractor.html" className="group-hover:text-purple-600 transition-colors">
                  Text Extractor & Replace
                </Link>
              </li>
            </ul>
          </div>
          <div className="mt-8 pt-4 border-t border-gray-100 flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-purple-600 flex items-center gap-1">
              2 Text & Domain tools available
            </span>
            <Link
              to="/domain-text-toolkit.html"
              className="text-[10px] font-black uppercase tracking-wider text-purple-600 hover:text-purple-800 transition-colors"
            >
              Open Toolkit →
            </Link>
          </div>
        </motion.div>

        {/* Category Card 4 */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
          className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
        >
          <div>
            <div className="w-10 h-10 bg-purple-50 rounded-lg flex items-center justify-center text-purple-600 mb-4 border border-purple-100">
              <HelpCircle className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 mb-2">Legal & Privacy Center</h3>
            <p className="text-xs text-gray-500 mb-6 leading-relaxed">
              Read our absolute privacy guarantee statements regarding how your custom transactional inputs never leave your computer.
            </p>
            <ul className="space-y-3.5 text-xs text-gray-600 font-medium">
              <li className="flex items-center gap-2 group">
                <span className="w-1.5 h-1.5 rounded-full bg-purple-200 group-hover:bg-purple-600 transition-colors shrink-0"></span>
                <Link to="/privacy-policy.html" className="group-hover:text-purple-600 transition-colors">
                  Privacy Policy & Datashare
                </Link>
              </li>
              <li className="flex items-center gap-2 group">
                <span className="w-1.5 h-1.5 rounded-full bg-purple-200 group-hover:bg-purple-600 transition-colors shrink-0"></span>
                <Link to="/terms-of-service.html" className="group-hover:text-purple-600 transition-colors">
                  Terms of Service & Usage
                </Link>
              </li>
            </ul>
          </div>
          <div className="mt-8 pt-4 border-t border-gray-100">
            <span className="text-[10px] font-bold uppercase tracking-wider text-purple-600 flex items-center gap-1">
              General platform guidelines
            </span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
