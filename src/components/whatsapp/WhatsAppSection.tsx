"use client";

import { useEffect, useRef, useState } from "react";

type TabMode = "name" | "link";
type PackShape = "pouch" | "bottle" | "bar" | "box";

interface ProductResult {
  id: string;
  name: string;
  brand: string;
  subtitle: string;
  shape: PackShape;
  c1: string;
  c2: string;
  c3: string;
  grade: "A" | "B" | "C" | "D" | "E";
  gradeColor: string;
  score: number;
  rating: string;
  warnings: string;
  isClean?: boolean;
  swapText: string;
}

interface ChatMessage {
  id: string;
  sender: "me" | "bot";
  text?: string;
  product?: ProductResult;
  time: string;
}

const PRODUCTS: Record<string, ProductResult> = {
  p8: {
    id: "p8",
    name: "Masala Moong Dal",
    brand: "TIFFIN TALES",
    subtitle: "Moong Dal",
    shape: "pouch",
    c1: "#F2A900",
    c2: "#9C6A00",
    c3: "#FFD866",
    grade: "C",
    gradeColor: "#E6B800",
    score: 44,
    rating: "Moderate",
    warnings: "High in calories, High in salt",
    swapText: "Makhana Pudina Lightly Salted (77/100)",
  },
  p13: {
    id: "p13",
    name: "Mango Fruit Drink",
    brand: "SWEET STREET",
    subtitle: "Fruit Drink",
    shape: "bottle",
    c1: "#FFA000",
    c2: "#B26A00",
    c3: "#FFD166",
    grade: "E",
    gradeColor: "#E3262B",
    score: 19,
    rating: "Poor",
    warnings: "High in sugar",
    swapText: "Unsweetened Soy Milk (82/100)",
  },
  p21: {
    id: "p21",
    name: "Whey Protein Bar Choco Almond",
    brand: "PROTEO",
    subtitle: "Choco Almond",
    shape: "bar",
    c1: "#4E342E",
    c2: "#22140F",
    c3: "#95735F",
    grade: "C",
    gradeColor: "#E6B800",
    score: 42,
    rating: "Moderate",
    warnings: "High in sugar, High in sat. fat",
    swapText: "Millet Protein Bar Peanut (66/100)",
  },
  p11: {
    id: "p11",
    name: "Rolled Oats 100% Wholegrain",
    brand: "GREEN LADLE",
    subtitle: "100% Wholegrain",
    shape: "box",
    c1: "#E3C68E",
    c2: "#9A7B40",
    c3: "#FFF0C9",
    grade: "A",
    gradeColor: "#00A651",
    score: 88,
    rating: "Excellent",
    warnings: "No red warnings",
    isClean: true,
    swapText: "One of the best in its category.",
  },
  p15: {
    id: "p15",
    name: "Classic Corn Flakes",
    brand: "SUNNY MORNING",
    subtitle: "Corn Flakes",
    shape: "box",
    c1: "#F59E0B",
    c2: "#B45309",
    c3: "#FDE68A",
    grade: "C",
    gradeColor: "#E6B800",
    score: 48,
    rating: "Moderate",
    warnings: "High in sugar, High in salt",
    swapText: "Rolled Oats 100% Wholegrain (88/100)",
  },
};

const NAME_CHIPS = [
  { label: "moong dal", value: "moong dal" },
  { label: "mango drink", value: "mango drink" },
  { label: "protein bar", value: "protein bar" },
  { label: "corn flakes", value: "corn flakes" },
];

const LINK_CHIPS = [
  {
    label: "blinkit.com/prn/cola-energy-dr…",
    value: "https://blinkit.com/prn/cola-energy-drink",
  },
  {
    label: "www.zeptonow.com/pn/rolled-oat…",
    value: "https://www.zeptonow.com/pn/rolled-oats",
  },
  {
    label: "www.amazon.in/dp/masala-moong-…",
    value: "https://www.amazon.in/dp/masala-moong-dal",
  },
];

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: "welcome",
    sender: "bot",
    text: "Hi! 👋 Send a product name or a Blinkit, Zepto or Amazon link to get its score, warnings and a better swap.",
    time: "Now",
  },
];

function resolveProduct(query: string): ProductResult {
  const q = query.toLowerCase();
  if (q.includes("moong") || q.includes("dal")) return PRODUCTS.p8;
  if (q.includes("mango") || q.includes("cola") || q.includes("energy") || q.includes("drink")) {
    return PRODUCTS.p13;
  }
  if (q.includes("protein") || q.includes("bar")) return PRODUCTS.p21;
  if (q.includes("oat") || q.includes("zepto")) return PRODUCTS.p11;
  if (q.includes("corn") || q.includes("flake")) return PRODUCTS.p15;

  const cleanTitle = query
    .replace(/^https?:\/\/(www\.)?[^/]+\//i, "")
    .replace(/[-_/]+/g, " ")
    .trim()
    .slice(0, 28);

  return {
    id: "custom",
    name: cleanTitle ? cleanTitle.replace(/\b\w/g, (c) => c.toUpperCase()) : "Packaged Snack",
    brand: "FACTSSCAN",
    subtitle: "Scanned Item",
    shape: "pouch",
    c1: "#26A69A",
    c2: "#00695C",
    c3: "#80CBC4",
    grade: "B",
    gradeColor: "#7CC243",
    score: 74,
    rating: "Good",
    warnings: "Moderate sodium",
    swapText: "Rolled Oats 100% Wholegrain (88/100)",
  };
}

function formatNow(): string {
  const now = new Date();
  let hours = now.getHours();
  const minutes = String(now.getMinutes()).padStart(2, "0");
  const ampm = hours >= 12 ? "pm" : "am";
  hours = hours % 12 || 12;
  return `${String(hours).padStart(2, "0")}:${minutes} ${ampm}`;
}

function MiniPackGraphic({ product }: { product: ProductResult }) {
  const shapeClass =
    product.shape === "bottle"
      ? "h-12 w-8 rounded-t-xl rounded-b-md"
      : product.shape === "bar"
        ? "h-9 w-13 rounded-md"
        : product.shape === "box"
          ? "h-12 w-10 rounded-sm"
          : "h-12 w-10 rounded-lg";

  return (
    <div
      className={`relative flex shrink-0 flex-col items-center justify-center overflow-hidden shadow-xs ${shapeClass}`}
      style={{
        background: `linear-gradient(145deg, ${product.c1}, ${product.c2})`,
      }}
      aria-hidden="true"
    >
      <div
        className="absolute inset-x-0 top-0 h-1.5 opacity-70"
        style={{ backgroundColor: product.c3 }}
      />
      <div className="mx-0.5 rounded-[3px] bg-white/95 px-1 py-0.5 text-center shadow-2xs">
        <div className="text-[5px] font-black leading-tight tracking-tight text-[#111827]">
          {product.brand}
        </div>
        <div className="text-[4.5px] leading-tight text-[#4B5563]">
          {product.subtitle}
        </div>
      </div>
    </div>
  );
}

export default function WhatsAppSection() {
  const [activeTab, setActiveTab] = useState<TabMode>("name");
  const [inputValue, setInputValue] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<ProductResult | null>(
    null
  );
  const [showMissingModal, setShowMissingModal] = useState(false);
  const [missingName, setMissingName] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  const chatRef = useRef<HTMLDivElement>(null);
  const typingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  useEffect(() => {
    return () => {
      if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 2800);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const sendQuery = (rawQuery: string) => {
    const trimmed = rawQuery.trim();
    if (!trimmed) return;

    const time = formatNow();
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: "me",
      text: trimmed,
      time,
    };
    const botMsg: ChatMessage = {
      id: `b-${Date.now() + 1}`,
      sender: "bot",
      product: resolveProduct(trimmed),
      time,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue("");
    setIsTyping(true);

    if (typingTimerRef.current) {
      clearTimeout(typingTimerRef.current);
    }

    typingTimerRef.current = setTimeout(() => {
      setIsTyping(false);
      setMessages((prev) => [...prev, botMsg]);
    }, 850);
  };

  const handleTabChange = (mode: TabMode) => {
    setActiveTab(mode);
    setInputValue("");
  };

  const chips = activeTab === "name" ? NAME_CHIPS : LINK_CHIPS;

  return (
    <section
      id="whatsapp"
      className="w-full bg-gradient-to-b from-[#F5FCF7] to-[#EAF7EE] px-4 py-16 sm:px-10 sm:py-24 lg:px-16"
    >
      <div className="mx-auto grid max-w-[1220px] grid-cols-1 items-center gap-10 lg:grid-cols-[1fr_380px] lg:gap-12">
        {/* Left Column */}
        <div className="mx-auto w-full max-w-[780px] lg:mx-0">
          <span className="inline-block rounded-full bg-[var(--fs-mint-pill)] px-3.5 py-1.5 text-xs font-bold text-[#0A5C2B]">
            New · No app needed
          </span>

          <h2 className="fs-h2-section mt-4 text-[#0A5C2B]">
            Check any food on WhatsApp.
          </h2>

          <p className="fs-p-lead mt-[14px] max-w-[58ch] text-[#4A5E52]">
            Send a barcode photo, a product name, or a Blinkit, Zepto or Amazon
            link to FactsScan on WhatsApp. Get the score, warnings and a better
            swap in seconds.
          </p>

          {/* Mode Tabs */}
          <div
            className="mt-6 inline-flex max-w-full flex-wrap rounded-full bg-[#E8EFEA] p-1"
            role="group"
            aria-label="Try it"
          >
            <button
              type="button"
              onClick={() => handleTabChange("name")}
              className={`h-[36px] cursor-pointer rounded-full px-3 text-sm font-bold transition sm:h-[40px] sm:px-4 sm:text-[17px] ${activeTab === "name"
                ? "bg-white text-[#0A5C2B] shadow-xs"
                : "text-[#4A5E52] hover:text-[#0A5C2B]"
                }`}
            >
              Type a product
            </button>
            <button
              type="button"
              onClick={() => handleTabChange("link")}
              className={`h-[36px] cursor-pointer rounded-full px-3 text-sm font-bold transition sm:h-[40px] sm:px-4 sm:text-[17px] ${activeTab === "link"
                ? "bg-white text-[#0A5C2B] shadow-xs"
                : "text-[#4A5E52] hover:text-[#0A5C2B]"
                }`}
            >
              Paste a shop link
            </button>
          </div>

          {/* Try Input Form */}
          <form
            className="mt-4 flex max-w-[520px] items-center gap-2 sm:gap-2.5"
            onSubmit={(e) => {
              e.preventDefault();
              sendQuery(inputValue);
            }}
          >
            <label className="sr-only" htmlFor="waIn">
              Message
            </label>
            <input
              id="waIn"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={
                activeTab === "name"
                  ? "Type a product name (e.g. moong dal)"
                  : "Paste a Blinkit, Zepto or Amazon link"
              }
              autoComplete="off"
              className="h-[44px] min-w-0 w-full rounded-full border border-[#D4DFD7] bg-white px-4 text-sm font-medium text-[#111827] shadow-2xs outline-none transition placeholder:text-[#9CA3AF] focus:border-[#00843A] focus:ring-2 focus:ring-[#00843A]/15 sm:h-[46px] sm:px-5 sm:text-[15px]"
            />
            <button
              type="submit"
              className="h-[44px] shrink-0 cursor-pointer rounded-full bg-[#00843A] px-5 text-sm font-bold text-white shadow-xs transition hover:bg-[#006D30] sm:h-[46px] sm:px-6 sm:text-[15px]"
            >
              Send
            </button>
          </form>

          {/* Quick Chips */}
          <div className="mt-3.5 flex flex-wrap gap-2">
            {chips.map((chip) => (
              <button
                key={chip.label}
                type="button"
                onClick={() => sendQuery(chip.value)}
                className="max-w-full cursor-pointer truncate rounded-full border border-[#D4DFD7] bg-white px-3 py-1.5 text-xs font-medium text-[#374151] transition hover:border-[#00843A] hover:text-[#00843A] sm:px-3.5 sm:text-[13px]"
              >
                {chip.label}
              </button>
            ))}
          </div>

          {/* CTA Row */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a
              href="#whatsapp"
              onClick={(e) => {
                e.preventDefault();
                setToastMessage("Opens WhatsApp chat with FactsScan (demo)");
              }}
              className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-sm font-bold text-[#052E16] shadow-xs transition hover:bg-[#20BD5A] sm:min-h-[50px] sm:w-auto sm:px-6 sm:text-[16px]"
            >
              <span aria-hidden="true">💬</span> Chat on WhatsApp
            </a>

            <button
              type="button"
              onClick={() => setShowMissingModal(true)}
              className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border-[1.5px] border-[#00843A]/45 bg-white px-5 py-2.5 text-center text-sm font-bold text-[#00843A] transition hover:border-[#00843A] hover:bg-[#F7FCF9] sm:min-h-[50px] sm:w-auto sm:px-6 sm:text-[16px]"
            >
              <span aria-hidden="true">📷</span> Product not found? Add it, earn
              50 points
            </button>
          </div>
        </div>

        {/* Right Column: WhatsApp Phone Mockup */}
        <div
          className="mx-auto flex h-[480px] w-full max-w-[380px] flex-col overflow-hidden rounded-[26px] border-[5px] border-[#111827] bg-[#ECE5DD] shadow-2xl sm:h-[560px] sm:rounded-[30px] sm:border-[6px]"
          aria-label="WhatsApp chat demo"
        >
          {/* WhatsApp Header */}
          <div className="flex shrink-0 items-center gap-3 bg-[#075E54] px-4 py-3 text-white">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FDE047] text-lg shadow-xs">
              🍋
            </span>
            <div className="leading-tight">
              <div className="text-[14.5px] font-bold">FactsScan</div>
              <div className="text-[11.5px] text-white/80">
                Business account · replies instantly
              </div>
            </div>
          </div>

          {/* WhatsApp Chat Stream */}
          <div
            ref={chatRef}
            aria-live="polite"
            className="flex-1 space-y-2.5 overflow-y-auto px-3.5 py-3.5"
            style={{
              backgroundImage:
                "repeating-linear-gradient(-45deg, rgba(0,0,0,0.025) 0px, rgba(0,0,0,0.025) 10px, transparent 10px, transparent 20px)",
            }}
          >
            {messages.map((msg) => {
              if (msg.sender === "me") {
                return (
                  <div key={msg.id} className="flex justify-end">
                    <div className="max-w-[84%] rounded-xl rounded-tr-xs bg-[#DCF8C6] px-3.5 py-2 text-[13px] font-medium text-[#111827] shadow-2xs">
                      <div className="break-all">{msg.text}</div>
                      <div className="mt-0.5 text-right text-[10.5px] text-[#6B7280]">
                        {msg.time}{" "}
                        <span className="text-[#34B7F1]" aria-hidden="true">
                          ✓✓
                        </span>
                      </div>
                    </div>
                  </div>
                );
              }

              if (!msg.product) {
                return (
                  <div key={msg.id} className="flex justify-start">
                    <div className="max-w-[86%] rounded-xl rounded-tl-xs bg-white px-3.5 py-2.5 text-[13px] font-medium leading-relaxed text-[#1F2937] shadow-2xs">
                      <div>{msg.text}</div>
                      <div className="mt-1 text-right text-[10.5px] text-[#9CA3AF]">
                        {msg.time}
                      </div>
                    </div>
                  </div>
                );
              }

              const p = msg.product;
              return (
                <div key={msg.id} className="flex justify-start">
                  <div className="w-[88%] rounded-xl rounded-tl-xs bg-white px-3.5 py-3 text-[13px] text-[#1F2937] shadow-2xs">
                    {/* Product Mini Card */}
                    <div className="mb-2.5 flex items-center gap-3 rounded-lg border border-[#F3F4F6] bg-[#FAFAFA] p-2.5">
                      <MiniPackGraphic product={p} />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[13.5px] font-extrabold text-[#111827]">
                          {p.name}
                        </div>
                        <div className="mt-1 flex items-center gap-1.5 text-xs text-[#4B5563]">
                          <span
                            className="inline-flex h-7 w-7 shrink-0 flex-col items-center justify-center text-white"
                            style={{
                              backgroundColor: p.gradeColor,
                              clipPath:
                                "polygon(0% 0%, 100% 0%, 100% 74%, 50% 100%, 0% 74%)",
                            }}
                          >
                            <span className="text-[5px] font-bold leading-none tracking-wider uppercase">
                              GRADE
                            </span>
                            <span className="text-[11px] font-black leading-none">
                              {p.grade}
                            </span>
                          </span>
                          <span className="font-bold text-[#111827]">
                            {p.score}/100
                          </span>
                          <span className="font-medium">· {p.rating}</span>
                        </div>
                      </div>
                    </div>

                    {/* Warnings & Swap */}
                    <div className="space-y-1 text-[12.5px] leading-snug">
                      <div>
                        {p.isClean ? "🟢" : "🔴"} {p.warnings}
                      </div>
                      <div>
                        {p.isClean ? (
                          <>👍 {p.swapText}</>
                        ) : (
                          <>
                            💡 Better swap: <b>{p.swapText}</b>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="mt-1.5 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => setSelectedProduct(p)}
                        className="cursor-pointer text-[11.5px] font-bold text-[#027EB5] hover:underline"
                      >
                        See full details ›
                      </button>
                      <span className="text-[10px] text-[#9CA3AF]">
                        {msg.time}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}

            {isTyping && (
              <div className="flex justify-start">
                <div
                  className="inline-flex items-center gap-1.5 rounded-xl rounded-tl-xs bg-white px-4 py-3 shadow-2xs"
                  aria-label="FactsScan is typing"
                >
                  <span
                    className="h-2 w-2 animate-bounce rounded-full bg-[#9CA3AF]"
                    style={{ animationDelay: "0ms" }}
                  />
                  <span
                    className="h-2 w-2 animate-bounce rounded-full bg-[#9CA3AF]"
                    style={{ animationDelay: "150ms" }}
                  />
                  <span
                    className="h-2 w-2 animate-bounce rounded-full bg-[#9CA3AF]"
                    style={{ animationDelay: "300ms" }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full bg-[#111827] px-5 py-2.5 text-xs font-semibold text-white shadow-lg">
          {toastMessage}
        </div>
      )}

      {/* Product Details Modal */}
      {selectedProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <MiniPackGraphic product={selectedProduct} />
                <div>
                  <div className="text-xs font-bold tracking-wide text-[#6B7280] uppercase">
                    {selectedProduct.brand}
                  </div>
                  <h3 className="text-lg font-extrabold text-[#111827]">
                    {selectedProduct.name}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProduct(null)}
                className="cursor-pointer rounded-full bg-[#F3F4F6] px-2.5 py-1 text-xs font-bold text-[#4B5563] hover:bg-[#E5E7EB]"
              >
                ✕
              </button>
            </div>

            <div className="mt-5 flex items-center gap-3 rounded-2xl bg-[#F9FAFB] p-4">
              <div
                className="flex h-12 w-12 flex-col items-center justify-center rounded-xl text-white"
                style={{ backgroundColor: selectedProduct.gradeColor }}
              >
                <span className="text-[7px] font-bold uppercase">GRADE</span>
                <span className="text-lg font-black leading-none">
                  {selectedProduct.grade}
                </span>
              </div>
              <div>
                <div className="text-base font-extrabold text-[#111827]">
                  {selectedProduct.score}/100 · {selectedProduct.rating}
                </div>
                <div className="text-xs text-[#4B5563]">
                  {selectedProduct.isClean ? "🟢" : "🔴"}{" "}
                  {selectedProduct.warnings}
                </div>
              </div>
            </div>

            <div className="mt-4 rounded-2xl bg-[#ECF8EF] p-4 text-sm text-[#0D5E33]">
              {selectedProduct.isClean ? (
                <>👍 {selectedProduct.swapText}</>
              ) : (
                <>
                  💡 <b>Better swap:</b> {selectedProduct.swapText}
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setSelectedProduct(null)}
              className="mt-5 w-full cursor-pointer rounded-full bg-[var(--fs-green-primary)] py-2.5 text-sm font-bold text-white transition hover:bg-[var(--fs-green-hover)]"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Add Missing Product Modal */}
      {showMissingModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
          onClick={() => setShowMissingModal(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-[#111827]">
                Add a missing product
              </h3>
              <button
                type="button"
                onClick={() => setShowMissingModal(false)}
                className="cursor-pointer rounded-full bg-[#F3F4F6] px-2.5 py-1 text-xs font-bold text-[#4B5563] hover:bg-[#E5E7EB]"
              >
                ✕
              </button>
            </div>
            <p className="mt-2 text-sm text-[#4B5563]">
              Snap the front pack &amp; nutrition label on WhatsApp or enter the
              product name below to earn <b>50 points</b>.
            </p>
            <form
              className="mt-4 space-y-3"
              onSubmit={(e) => {
                e.preventDefault();
                if (!missingName.trim()) return;
                setShowMissingModal(false);
                setMissingName("");
                setToastMessage(
                  "Thanks! Product submitted for review (+50 points)"
                );
              }}
            >
              <input
                type="text"
                value={missingName}
                onChange={(e) => setMissingName(e.target.value)}
                placeholder="Product name or barcode number"
                className="w-full rounded-xl border border-[#D1D5DB] px-4 py-2.5 text-sm text-[#111827] outline-none focus:border-[var(--fs-green-primary)]"
              />
              <button
                type="submit"
                className="w-full cursor-pointer rounded-full bg-[var(--fs-green-primary)] py-2.5 text-sm font-bold text-white transition hover:bg-[var(--fs-green-hover)]"
              >
                Submit &amp; earn 50 points
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}

