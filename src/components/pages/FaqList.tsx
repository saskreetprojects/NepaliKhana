"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { faqs } from "@/lib/pages-data";

export function FaqList() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="np-page__body">
      <div className="np-page__container" style={{ maxWidth: "48rem" }}>
        {faqs.map((faq, index) => {
          const isOpen = openIndex === index;
          return (
            <div key={faq.question} className="np-page-faq__item">
              <button
                type="button"
                className="np-page-faq__question"
                onClick={() => setOpenIndex(isOpen ? null : index)}
                aria-expanded={isOpen}
              >
                {faq.question}
                <ChevronDown
                  className="h-5 w-5 shrink-0 transition-transform"
                  style={{ transform: isOpen ? "rotate(180deg)" : undefined }}
                  aria-hidden
                />
              </button>
              {isOpen && <p className="np-page-faq__answer">{faq.answer}</p>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
