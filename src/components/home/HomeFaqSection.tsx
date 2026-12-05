'use client';

import React, { useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';
import { HOME_FAQS, getFaqJsonLd } from '@/lib/seo';

export const HomeFaqSection = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const faqJsonLd = getFaqJsonLd();

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="py-20 bg-white border-t border-stone-200/80"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12 space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-stone-100 border border-stone-200 text-stone-700 text-xs font-bold uppercase tracking-wider">
            <HelpCircle className="w-3.5 h-3.5 text-brand-600" />
            <span>Export, MOQ &amp; Compliance Guide</span>
          </div>
          <h2
            id="faq-heading"
            className="text-3xl sm:text-4xl font-serif font-black text-stone-900 tracking-tight"
          >
            Frequently Asked Questions
          </h2>
          <p className="text-sm sm:text-base text-stone-600">
            Key specifications, minimum order quantities, certifications, and Ex-Works shipping terms from Lari Industries Kanpur.
          </p>
        </div>

        <div className="space-y-3">
          {HOME_FAQS.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={faq.question}
                className="rounded-2xl border border-stone-200 bg-stone-50/70 overflow-hidden transition-colors"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 hover:bg-stone-100/70 transition-colors"
                >
                  <h3 className="font-serif font-bold text-base sm:text-lg text-stone-900">
                    {faq.question}
                  </h3>
                  <ChevronDown
                    className={`w-5 h-5 text-brand-600 flex-shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 text-sm text-stone-600 leading-relaxed border-t border-stone-200/70 pt-3 bg-white">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
