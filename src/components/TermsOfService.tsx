import React from 'react';

const TermsOfService = () => {
  return (
    <main id="terms-content" className="max-w-4xl mx-auto py-12 px-4 sm:px-6 space-y-12 text-gray-800 transition-colors duration-300">
      <div className="space-y-4 border-b border-gray-100 pb-8">
        <h1 className="text-4xl md:text-5xl font-black text-purple-600 tracking-tight">
          Terms of Service
        </h1>
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-400">
          Last Updated: May 2026
        </p>
      </div>

      <section className="space-y-6">
        <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <span className="w-1.5 h-6 bg-purple-600 rounded-full"></span>
          1. Acceptance of Terms
        </h2>
        <p className="leading-relaxed">
          By accessing or using <span className="font-bold text-gray-900">tollslist.site</span>, you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use our website or tools.
        </p>
      </section>

      <section className="space-y-6">
        <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <span className="w-1.5 h-6 bg-purple-600 rounded-full"></span>
          2. Financial Calculators Disclaimer
        </h2>
        <div className="bg-amber-50 border-l-4 border-amber-400 p-6 rounded-r-2xl">
          <p className="text-sm font-medium text-amber-900">
            While our financial tools (PayPal, Cash Plus, and Currency Exchange) and 2FA Authenticator strive for maximum accuracy, they are provided "as is" strictly for <span className="font-bold underline text-[#2d3748] decoration-amber-500/30">informational purposes</span>. 
          </p>
        </div>
        <p className="leading-relaxed">
          Tollslist.site, its developers, and affiliates are not responsible for any financial discrepancies, calculation errors, or trading losses incurred while using these tools. Users should always verify final figures with the respective service providers before initiating transactions.
        </p>
      </section>

      <section className="space-y-6">
        <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <span className="w-1.5 h-6 bg-purple-600 rounded-full"></span>
          4. BIN Generator Strict Disclaimer
        </h2>
        <div className="bg-red-50 border-l-4 border-red-500 p-6 rounded-r-2xl">
          <p className="text-sm font-bold text-red-900 uppercase tracking-wide mb-2 italic">
            CRITICAL SAFETY WARNING
          </p>
          <p className="text-sm font-medium text-red-700 leading-relaxed">
            The BIN Generator generates mathematically valid (via Luhn algorithm) but <span className="font-black underline decoration-red-500/40">entirely fake, dummy credit card numbers</span>. These are intended solely for UI/UX sandbox testing by software developers and quality assurance teams. 
          </p>
        </div>
        <p className="leading-relaxed text-sm font-bold">
          Any attempt to use these generated numbers for fraudulent activity, real purchases, or any form of deception is strictly prohibited. tollslist.site does not support or condone illegal activities.
        </p>
      </section>

      <section className="space-y-6">
        <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <span className="w-1.5 h-6 bg-purple-600 rounded-full"></span>
          5. Modifications to Service
        </h2>
        <p className="leading-relaxed">
          We reserve the right to modify, suspend, or discontinue any part of the site at any time without prior notice. We may also update these terms from time to time; your continued use of the site after such changes constitutes acceptance of the new terms.
        </p>
      </section>

      <div className="pt-8 text-center">
        <p className="text-xs text-gray-400 font-medium">
          Last revised on the 13th of May, 2026.
        </p>
      </div>
    </main>
  );
};

export default TermsOfService;
