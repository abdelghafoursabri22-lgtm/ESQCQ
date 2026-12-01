import React from 'react';

const TermsOfService = () => {
  return (
    <article id="terms-content" className="max-w-4xl mx-auto py-10 px-6 sm:px-10 space-y-10 text-[#101B35]">
      <div className="space-y-2 border-b border-slate-200 pb-6">
        <p className="text-xs font-bold uppercase tracking-wider text-[#1765D8]">
          Legal &amp; Usage Rules
        </p>
        <h1 className="text-3xl md:text-4xl font-extrabold text-[#101B35] tracking-tight">
          Terms of Service
        </h1>
        <p className="text-xs font-medium text-[#64748B]">
          Last Updated: May 2026
        </p>
      </div>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-[#101B35]">
          1. Acceptance of Terms
        </h2>
        <p className="text-sm text-[#64748B] leading-relaxed">
          By accessing or using <span className="font-semibold text-[#101B35]">ToolsList.site</span>, you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use our website or tools.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-bold text-[#101B35]">
          2. Financial Calculators Disclaimer
        </h2>
        <div className="bg-amber-50 border border-amber-200 p-5 rounded-xl">
          <p className="text-sm font-medium text-amber-900 leading-relaxed">
            Our financial tools (PayPal Fee Calculator, Cash Plus FEE Calculator, and Currency Exchange) and 2FA Authenticator are provided "as is" strictly for informational purposes.
          </p>
        </div>
        <p className="text-sm text-[#64748B] leading-relaxed">
          ToolsList.site, its developers, and affiliates are not responsible for any financial discrepancies, calculation errors, or trading losses incurred while using these tools. Users should always verify final figures with the respective service providers before initiating transactions.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-bold text-[#101B35]">
          3. BIN Generator Strict Disclaimer
        </h2>
        <div className="bg-red-50 border border-red-200 p-5 rounded-xl space-y-1.5">
          <p className="text-xs font-extrabold text-red-900 uppercase tracking-wide">
            Sandbox Testing Notice
          </p>
          <p className="text-sm font-medium text-red-800 leading-relaxed">
            The BIN Generator generates mathematically valid (via Luhn algorithm) dummy credit card numbers intended solely for UI/UX and QA sandbox testing by software developers.
          </p>
        </div>
        <p className="text-sm font-semibold text-[#101B35] leading-relaxed">
          Any attempt to use these generated numbers for fraudulent activity, real purchases, or deception is strictly prohibited.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-[#101B35]">
          4. Modifications to Service
        </h2>
        <p className="text-sm text-[#64748B] leading-relaxed">
          We reserve the right to modify, suspend, or discontinue any part of the site at any time without prior notice. Your continued use of the site after updates constitutes acceptance of the revised terms.
        </p>
      </section>

      <div className="pt-4 border-t border-slate-100">
        <p className="text-xs text-[#64748B] font-medium">
          Last revised on May 13, 2026.
        </p>
      </div>
    </article>
  );
};

export default TermsOfService;
