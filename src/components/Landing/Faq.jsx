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
    <section id="faq" className="bg-surface-muted border-y border-border py-16 lg:py-[120px]">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-4">
            <h2 className="text-[28px] leading-[34px] tracking-[-0.5px] lg:text-[40px] lg:leading-[48px] lg:tracking-[-1.0px] font-bold text-text-primary text-balance">
              Frequently asked <span className="font-light">questions</span>
            </h2>
            <p className="text-[16px] leading-[26px] font-normal text-text-secondary mt-3">
              Answers to common operational, access, and security questions.
            </p>
          </div>

          <div className="lg:col-span-8">
            <div className="border border-border rounded-2xl bg-surface divide-y divide-border overflow-hidden">
              {FAQ_ITEMS.map((item) => {
                const isOpen = openId === item.id;
                const triggerId = `${item.id}-trigger`;
                const panelId = `${item.id}-panel`;

                return (
                  <div key={item.id}>
                    <h3>
                      <button
                        type="button"
                        id={triggerId}
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() => toggle(item.id)}
                        className="w-full flex items-center justify-between gap-4 px-6 py-5 min-h-[44px] text-left hover:bg-surface-muted transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
                      >
                        <span className="text-[18px] leading-[26px] font-semibold text-text-primary">
                          {item.question}
                        </span>
                        <ChevronDown
                          className={`w-5 h-5 text-text-muted shrink-0 transition-transform duration-150 ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                          aria-hidden="true"
                        />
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
                          <div className="px-6 pb-5">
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
