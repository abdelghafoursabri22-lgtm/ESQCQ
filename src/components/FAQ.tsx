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
    <section className="py-24 px-0 max-w-4xl mx-auto border-t border-gray-100 mt-12 transition-colors duration-300">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaMarkup) }}
      />
      
      <div className="flex flex-col items-center text-center mb-16 px-4">
        <div className="inline-block bg-purple-100 text-primary text-[10px] font-black px-4 py-1.5 rounded-full uppercase tracking-[0.25em] mb-6">
          Guide & Support
        </div>
        <h2 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-6 tracking-tight">
          {title || <><span className="text-primary italic">Everything You</span> <br className="hidden md:block" />Need to Know</>}
        </h2>
        <p className="text-gray-500 font-medium max-w-lg leading-relaxed">
          {subtitle || "Find answers below or reach out to our team."}
        </p>
      </div>

      <div className="space-y-4 px-4">
        {items.map((item, index) => (
          <div
            key={index}
            className="bg-white rounded-[2rem] border border-gray-100 overflow-hidden transition-all hover:border-primary/20 shadow-sm hover:shadow-md"
          >
            <button
              onClick={() => setActiveIndex(activeIndex === index ? null : index)}
              className="w-full px-8 py-6 text-left flex items-center justify-between font-bold text-gray-800 hover:text-primary transition-colors group"
            >
              <span className="text-sm md:text-base">{item.question}</span>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${activeIndex === index ? 'bg-primary text-white rotate-180' : 'bg-gray-50 text-gray-400 group-hover:bg-primary/10 group-hover:text-primary'}`}>
                <ChevronDown className="w-4 h-4" />
              </div>
            </button>
            <AnimatePresence>
              {activeIndex === index && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3, ease: 'easeInOut' }}
                >
                  <div className="px-8 pb-8 text-gray-500 leading-relaxed font-medium text-sm md:text-base border-t border-gray-50 pt-6">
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
