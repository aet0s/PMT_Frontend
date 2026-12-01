// client/src/components/Landing/Faq.jsx
import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { FAQ_ITEMS } from '../../lib/landingConfig';

export default function Faq({ reducedMotion }) {
  const [openId, setOpenId] = useState(FAQ_ITEMS[0]?.id || null);

  const toggle = (id) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section id="faq" className="bg-surface py-20 lg:py-32">
      <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-tint border border-primary/20 mb-4">
              <span className="w-1.5 h-1.5 rounded-full bg-primary" aria-hidden="true" />
              <span className="text-[11px] leading-[16px] tracking-[0.08em] uppercase font-semibold text-primary-text">
                Common Questions
              </span>
            </div>
            <h2 className="text-[32px] leading-[38px] tracking-[-0.025em] sm:text-[48px] sm:leading-[54px] lg:text-[52px] lg:leading-[58px] font-bold text-text-primary text-balance">
              Frequently asked <span className="font-light landing-gradient-text">questions</span>
            </h2>
            <p className="text-[17px] leading-[27px] font-normal text-text-secondary mt-3">
              Answers to common operational, access, and security questions.
            </p>
          </div>

          <div className="lg:col-span-8">
            <div className="border border-border rounded-3xl bg-surface divide-y divide-border overflow-hidden landing-shadow-soft">
              {FAQ_ITEMS.map((item) => {
                const isOpen = openId === item.id;
                const triggerId = `${item.id}-trigger`;
                const panelId = `${item.id}-panel`;

                return (
                  <div
                    key={item.id}
                    className={`relative transition-colors ${isOpen ? 'bg-landing-wash-blue/45' : 'bg-surface'}`}
                  >
                    {isOpen && (
                      <span className="absolute left-0 top-0 bottom-0 w-1 bg-primary" aria-hidden="true" />
                    )}
                    <h3>
                      <button
                        type="button"
                        id={triggerId}
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => toggle(item.id)}
                        className="w-full flex items-center justify-between gap-4 px-6 sm:px-8 py-6 min-h-[56px] text-left hover:bg-landing-wash-blue/35 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
                      >
                        <span className="text-[18px] leading-[26px] font-semibold text-text-primary">
                          {item.question}
                        </span>
                        <span
                          className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                            isOpen ? 'bg-primary text-white' : 'bg-surface-muted text-text-muted'
                          }`}
                        >
                          <ChevronDown
                            className={`w-4 h-4 transition-transform duration-150 ${isOpen ? 'rotate-180' : ''}`}
                            aria-hidden="true"
                          />
                        </span>
                      </button>
                    </h3>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          id={panelId}
                          role="region"
                          aria-labelledby={triggerId}
                          initial={reducedMotion ? false : { opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={reducedMotion ? undefined : { opacity: 0, height: 0 }}
                          transition={{ duration: reducedMotion ? 0 : 0.2, ease: [0.2, 0, 0, 1] }}
                          className="overflow-hidden"
                        >
                          <div className="px-6 sm:px-8 pb-6">
                            <p className="text-[16px] leading-[26px] text-text-secondary">
                              {item.answer}
                            </p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
