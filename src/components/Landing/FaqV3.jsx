// client/src/components/Landing/FaqV3.jsx
// Accessible FAQ accordion using motion/react with truthful answers.

import React, { useState } from 'react';
import { Plus, Minus } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { FAQ_V3 } from '../../lib/landingDataV3';

export default function FaqV3({ reducedMotion }) {
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section
      id="faq"
      data-flow-anchor="faq"
      data-flow-side="left"
      className="relative z-10 py-20 lg:py-28"
    >
      <div className="max-w-[960px] mx-auto px-5 sm:px-8 lg:px-10">
        <div className="mb-12">
          <p className="landing-font-mono text-[12px] tracking-[0.14em] uppercase text-primary-text font-semibold mb-3">
            Questions &amp; answers
          </p>
          <h2 className="text-[34px] leading-[1.08] tracking-[-0.03em] sm:text-[48px] font-extrabold text-text-primary">
            Everything you need to <span className="font-light landing-gradient-text">know.</span>
          </h2>
        </div>

        <div className="border-t border-border-strong/70">
          {FAQ_V3.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.q} className="border-b border-border-strong/70">
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                  aria-expanded={isOpen}
                  aria-controls={`faq-v3-panel-${idx}`}
                  className="w-full py-6 flex items-center justify-between gap-4 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xl"
                >
                  <span className="text-[18px] sm:text-[20px] font-semibold text-text-primary">
                    {item.q}
                  </span>
                  <span className="w-8 h-8 rounded-full bg-surface border border-border flex items-center justify-center text-text-primary shrink-0">
                    {isOpen ? <Minus className="w-4 h-4" aria-hidden="true" /> : <Plus className="w-4 h-4" aria-hidden="true" />}
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={`faq-v3-panel-${idx}`}
                      initial={reducedMotion ? false : { height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={reducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                      transition={{ duration: reducedMotion ? 0 : 0.22 }}
                      className="overflow-hidden"
                    >
                      <p className="pb-6 text-[15px] sm:text-[16px] leading-[25px] text-text-secondary max-w-3xl">
                        {item.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
