"use client";

import { useState } from "react";

interface BlogCard {
  title: string;
  meta: string;
  href: string;
}

interface FaqItem {
  question: string;
  answer: string;
}

const BLOG_CARDS: BlogCard[] = [
  {
    title: "INS 621 (MSG): Uses, Safety and Common Foods Explained",
    meta: "Sweety Patel, 30 Jul 2026",
    href: "https://factsscan.com/blog/",
  },
  {
    title:
      "What Is INS 102 (Tartrazine)? Uses, Safety, and Foods That Contain It",
    meta: "Sweety Patel, 24 Jul 2026",
    href: "https://factsscan.com/blog/",
  },
  {
    title: "More on the FactsScan blog",
    meta: "Food and nutrition, explained",
    href: "https://factsscan.com/blog/",
  },
];

const FAQ_ITEMS: FaqItem[] = [
  {
    question: "What is FactsScan?",
    answer:
      "FactsScan helps you understand packaged food products by analysing ingredients, nutrition, additives, allergens, and health scores.",
  },
  {
    question: "Is FactsScan free or paid?",
    answer:
      "FactsScan offers a free tier for everyday scanning, with a Pro plan that unlocks deeper analysis and extra tools.",
  },
  {
    question: "Why can’t I find a product?",
    answer:
      "Our database grows every day, but some newer or regional products may not be indexed yet. You can request a product and we’ll add it.",
  },
  {
    question: "What is the FactsScan Product Score?",
    answer:
      "The Product Score is a single number that summarises a product’s overall healthfulness based on ingredients, nutrition, and additives.",
  },
  {
    question: "Can brands influence the FactsScan Product Score?",
    answer:
      "No. Scores are calculated independently using a fixed methodology. Brands can promote A and B grade products in spaces marked Sponsored, but they can never pay to change a score, a ranking or an alternative.",
  },
  {
    question: "What is the Daily Nutrition Guide?",
    answer:
      "The Daily Nutrition Guide shows how a product fits into your recommended daily intake of key nutrients.",
  },
  {
    question: "What is Portion Guidance?",
    answer:
      "Portion Guidance estimates a sensible serving size for a product so nutrition numbers are easier to put in context.",
  },
  {
    question: "What is FactsScan Pro, and what does it include?",
    answer:
      "FactsScan Pro adds unlimited scans, deeper additive breakdowns, personalised recommendations, and priority support.",
  },
];

export default function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="w-full bg-white px-4 py-8 sm:px-10 sm:py-24 lg:px-16">
      <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-start gap-10 lg:grid-cols-[360px_1fr] lg:gap-12 xl:grid-cols-[460.8px_1fr]">
        {/* Left Column: Heading & Blog Cards */}
        <div>
          <span className="inline-block rounded-full bg-[#E1F3E7] px-3.5 py-1.5 text-xs font-bold text-[#0A5C2B]">
            Questions
          </span>

          <h2 className="fs-h2-section mt-4 text-[#0A5C2B]">
            Frequently asked
          </h2>

          <div className="mt-6 space-y-3 sm:mt-7 sm:space-y-3.5">
            {BLOG_CARDS.map((card) => (
              <a
                key={card.title}
                href={card.href}
                target="_blank"
                rel="noopener noreferrer"
                className="block rounded-2xl bg-[#EBF7EF] px-4 py-3.5 transition-colors hover:bg-[#DFF1E5] sm:px-[18px] sm:py-[16px]"
              >
                <div className="text-[14.5px] font-bold leading-snug text-[#14261B] sm:text-[15.5px]">
                  {card.title}
                </div>
                <div className="mt-1.5 text-xs font-medium text-[#5A7063]">
                  {card.meta}
                </div>
              </a>
            ))}
          </div>
        </div>

        {/* Right Column: Accordion */}
        <div className="space-y-3">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item.question}
                className={`rounded-2xl border bg-white transition-shadow duration-200 ${isOpen
                    ? "border-[#CBE6D4] shadow-[0_10px_28px_rgba(10,92,43,0.06)]"
                    : "border-[#E5ECE7]"
                  }`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="relative flex w-full cursor-pointer items-center justify-between py-4 pr-12 pl-4 text-left text-[15px] font-bold leading-snug text-[#14261B] sm:pt-[18px] sm:pr-[54px] sm:pb-[18px] sm:pl-[20px] sm:text-[16.96px]"
                >
                  <span>{item.question}</span>
                  <span
                    className={`absolute top-1/2 right-3.5 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-base font-bold transition-colors sm:right-4 ${isOpen
                        ? "bg-[#00843A] text-white"
                        : "bg-[#E1F3E7] text-[#00843A]"
                      }`}
                    aria-hidden="true"
                  >
                    {isOpen ? "−" : "+"}
                  </span>
                </button>

                {isOpen && (
                  <p className="fs-p-body px-4 pb-4 text-[#4A5E52] sm:px-[20px] sm:pb-[20px]">
                    {item.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

