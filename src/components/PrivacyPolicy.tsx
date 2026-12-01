import React from 'react';

const PrivacyPolicy = () => {
  return (
    <article id="privacy-content" className="max-w-4xl mx-auto py-10 px-6 sm:px-10 space-y-10 text-[#101B35]">
      <div className="space-y-2 border-b border-slate-200 pb-6">
        <p className="text-xs font-bold uppercase tracking-wider text-[#1765D8]">
          Legal &amp; Privacy
        </p>
        <h1 className="text-3xl md:text-4xl font-extrabold text-[#101B35] tracking-tight">
          Privacy Policy
        </h1>
        <p className="text-xs font-medium text-[#64748B]">
          Last Updated: May 2026
        </p>
      </div>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-[#101B35]">
          1. Data Collection &amp; Privacy
        </h2>
        <p className="text-sm text-[#64748B] leading-relaxed">
          At <span className="font-semibold text-[#101B35]">ToolsList.site</span>, we do not require you to create an account, register, or provide any personal identifiable information (PII) to use our tools. We do not sell your personal data.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-[#101B35]">
          2. Client-Side Processing
        </h2>
        <p className="text-sm text-[#64748B] leading-relaxed">
          Calculations and operations performed in our <span className="font-semibold text-[#101B35]">PayPal Fee Calculator</span>, <span className="font-semibold text-[#101B35]">Cash Plus FEE Calculator</span>, <span className="font-semibold text-[#101B35]">BIN Generator</span>, <span className="font-semibold text-[#101B35]">2FA Authenticator</span>, and <span className="font-semibold text-[#101B35]">Domain &amp; Text Toolkit</span> run locally inside your browser. Your amounts, secret keys, text snippets, and domain lists are never sent to our servers.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-[#101B35]">
          3. Local Storage
        </h2>
        <p className="text-sm text-[#64748B] leading-relaxed">
          We use browser <span className="font-mono text-xs bg-[#F3F6FB] px-1.5 py-0.5 rounded text-[#101B35]">localStorage</span> only when needed for functional preferences (such as P2P Share pairing codes). We do not use advertising tracking cookies.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-[#101B35]">
          4. External Network Services
        </h2>
        <p className="text-sm text-[#64748B] leading-relaxed">
          Networked utilities such as <span className="font-semibold text-[#101B35]">Currency Exchange</span> (which fetches live market rates) and <span className="font-semibold text-[#101B35]">P2P Share</span> (which relays cross-device transfers) connect to external APIs only when you actively use those features.
        </p>
      </section>

      <div className="pt-4 border-t border-slate-100">
        <p className="text-xs text-[#64748B] font-medium">
          Questions about this policy can be sent to privacy@tollslist.site.
        </p>
      </div>
    </article>
  );
};

export default PrivacyPolicy;
