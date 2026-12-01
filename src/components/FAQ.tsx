/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronDown, HelpCircle } from 'lucide-react';

interface FAQProps {
  items: { question: string; answer: string }[];
  title?: string;
  subtitle?: string;
}

export default function FAQ({ items, title, subtitle }: FAQProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(0);

  // FAQ Schema for SEO
  const schemaMarkup = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": items.map(item => ({
      "@type": "Question",
      "name": item.question,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": item.answer
      }
    }))
  };

  return (
    <section className="py-14 px-0 max-w-4xl mx-auto border-t border-slate-200 mt-4">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaMarkup) }}
      />
      
      <div className="flex flex-col items-center text-center mb-10 px-4 space-y-3">
        <p className="text-xs font-bold uppercase tracking-wider text-[#1765D8]">
          Guide &amp; Support
        </p>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-[#101B35] tracking-tight">
          {title || 'Frequently Asked Questions'}
        </h2>
        <p className="text-sm text-[#64748B] font-medium max-w-lg leading-relaxed">
          {subtitle || "Find answers below or reach out to our team."}
        </p>
      </div>

      <div className="space-y-3 px-4">
        {items.map((item, index) => (
          <div
            key={index}
            className="bg-white rounded-2xl border border-slate-200 overflow-hidden transition-all hover:border-[#1765D8]/40 shadow-xs"
          >
            <button
              type="button"
              onClick={() => setActiveIndex(activeIndex === index ? null : index)}
              className="w-full px-6 py-5 text-left flex items-center justify-between gap-4 font-bold text-[#101B35] hover:text-[#1765D8] transition-colors group cursor-pointer"
            >
              <span className="text-sm md:text-base">{item.question}</span>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all ${activeIndex === index ? 'bg-[#1765D8] text-white rotate-180' : 'bg-[#F3F6FB] text-[#64748B] group-hover:bg-blue-50 group-hover:text-[#1765D8]'}`}>
                <ChevronDown className="w-4 h-4" />
              </div>
            </button>
            <AnimatePresence>
              {activeIndex === index && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25, ease: 'easeInOut' }}
                >
                  <div className="px-6 pb-6 text-[#64748B] leading-relaxed font-medium text-sm border-t border-slate-100 pt-4">
                    {item.answer}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ))}
      </div>
    </section>
  );
}
