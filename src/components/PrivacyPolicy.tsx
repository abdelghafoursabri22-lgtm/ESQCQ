import React from 'react';

const PrivacyPolicy = () => {
  return (
    <main id="privacy-content" className="max-w-4xl mx-auto py-12 px-4 sm:px-6 space-y-12 text-gray-800 transition-colors duration-300">
      <div className="space-y-4 border-b border-gray-100 pb-8">
        <h1 className="text-4xl md:text-5xl font-black text-purple-600 tracking-tight">
          Privacy Policy
        </h1>
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-400">
          Last Updated: May 2026
        </p>
      </div>

      <section className="space-y-6">
        <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <span className="w-1.5 h-6 bg-purple-600 rounded-full"></span>
          Data Collection & Privacy
        </h2>
        <p className="leading-relaxed">
          At <span className="font-bold text-gray-900">tollslist.site</span>, we believe privacy is a fundamental right. Unlike many web tools, we do <span className="underline decoration-purple-500/30 underline-offset-4 decoration-2">not</span> require you to create an account, register, or provide any personal identifiable information (PII) to use our services. We do not collect, store, or sell your personal data.
        </p>
      </section>

      <section className="space-y-6">
        <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <span className="w-1.5 h-6 bg-purple-600 rounded-full"></span>
          Client-Side Processing (Financial Tools)
        </h2>
        <p className="leading-relaxed">
          All calculations performed using our <span className="font-bold text-gray-900">PayPal Fee Calculator</span>, <span className="font-bold text-gray-900">Cash Plus FEE Calculator</span>, and <span className="font-bold text-gray-900">2FA Authenticator</span> run entirely locally in your browser. The data you enter (amounts, rates, etc.) never leaves your device and is not transmitted to our servers.
        </p>
      </section>

      <section className="space-y-6">
        <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <span className="w-1.5 h-6 bg-purple-600 rounded-full"></span>
          Cookies & Local Storage
        </h2>
        <p className="leading-relaxed">
          We use browser <span className="font-mono text-xs bg-gray-100 px-1.5 py-0.5 rounded">localStorage</span> purely to save your UI preferences. This keeps the site consistent for your next visit without requiring a server-side profile. We do not use tracking cookies for advertising purposes.
        </p>
      </section>

      <section className="space-y-6">
        <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
          <span className="w-1.5 h-6 bg-purple-600 rounded-full"></span>
          Third-Party Services
        </h2>
        <p className="leading-relaxed">
          We utilize third-party APIs for specific features, such as fetching live currency exchange rates. These services may receive generic technical data (like your IP address) as part of the request, but no personal information from tollslist.site is shared with them. We may also use basic, anonymous analytics to understand site traffic and improve our tools.
        </p>
      </section>

      <div className="pt-8 text-center">
        <p className="text-xs text-gray-400 font-medium">
          If you have any questions about this policy, please context us at privacy@tollslist.site
        </p>
      </div>
    </main>
  );
};

export default PrivacyPolicy;
