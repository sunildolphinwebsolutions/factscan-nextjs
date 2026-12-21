"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ROUTES } from "@/lib/routes";
import { useBasketStore } from "@/store/useBasketStore";
import { MOCK_STORE_PRODUCTS } from "../mockData";
import { useAllStoreProductsQuery } from "../useStoreQueries";
import BasketItemRow from "./BasketItemRow";
import BasketSummaryCard from "./BasketSummaryCard";
import { calculateBasketMetrics } from "./basketService";
import { FamilyMember } from "./basketTypes";
import FamilySelectorBar from "./FamilySelectorBar";

export default function MyBasketPageClient() {
  const { data: allProducts = MOCK_STORE_PRODUCTS } = useAllStoreProductsQuery();
  const members = useBasketStore((state) => state.members);
  const selectedMemberId = useBasketStore((state) => state.selectedMemberId);
  const items = useBasketStore((state) => state.items);
  const preferBestValue = useBasketStore((state) => state.preferBestValue);

  const addMember = useBasketStore((state) => state.addMember);
  const setSelectedMemberId = useBasketStore((state) => state.selectMember);
  const addProduct = useBasketStore((state) => state.addProduct);
  const handleUpdateQty = useBasketStore((state) => state.updateQty);
  const handleSwapProduct = useBasketStore((state) => state.swapProduct);
  const handleApplyAllSwaps = useBasketStore((state) => state.applyAllSwaps);
  const setPreferBestValue = useBasketStore((state) => state.setPreferBestValue);

  const [selectedAddId, setSelectedAddId] = useState(
    allProducts[2]?.id ?? allProducts[0].id
  );

  useEffect(() => {
    void useBasketStore.persist.rehydrate();
  }, []);

  const selectedMember = useMemo(
    () => members.find((m) => m.id === selectedMemberId) ?? members[0],
    [members, selectedMemberId]
  );

  const metrics = useMemo(
    () => calculateBasketMetrics(items, selectedMember, preferBestValue),
    [items, selectedMember, preferBestValue]
  );

  const handleAddMember = (newMember: Omit<FamilyMember, "id">) => {
    addMember(newMember);
  };

  const handleAddProduct = () => {
    const product = allProducts.find((p) => p.id === selectedAddId);
    if (!product) return;
    addProduct(product);
  };

  return (
    <main className="w-full flex-1 bg-white pb-16">
      {/* Top Header Band with linear-gradient(180deg, #FFF7CC, #fff) */}
      <section className="w-full bg-[linear-gradient(180deg,#FFF7CC,#ffffff)] px-4 pb-6 pt-6 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-[1200px]">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="text-xs font-medium text-[#6B7280]"
          >
            <ol className="flex items-center gap-1.5">
              <li>
                <Link href={ROUTES.home} className="text-[#007A37] hover:underline">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link href={ROUTES.store.root} className="text-[#007A37] hover:underline">
                  Store
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li className="text-[#374151]">My Basket</li>
            </ol>
          </nav>

          {/* Page Title */}
          <h1 className="mt-3 text-[36px] font-extrabold leading-[1.02] tracking-tight text-[#0A5C2B] sm:text-[52px] lg:text-[67.2px]">
            My Basket
          </h1>
          <p className="mt-[14px] max-w-[633px] text-[16px] text-[#4A5E52] sm:text-[18.4px]">
            Plan your weekly shopping for the whole family. We check every item
            for each person and suggest better swaps.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-[1200px] px-4 sm:px-8 lg:px-12">
        {/* Two-Column Main Layout */}
        <div className="mt-2 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_340px]">
          {/* Left Column */}
          <div className="space-y-5">
            <FamilySelectorBar
              members={members}
              selectedMemberId={selectedMember.id}
              onSelectMember={setSelectedMemberId}
              onAddMember={handleAddMember}
            />

            {/* Quick Add Bar */}
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <select
                value={selectedAddId}
                onChange={(e) => setSelectedAddId(e.target.value)}
                aria-label="Add a product"
                className="h-[56px] flex-1 cursor-pointer rounded-full border-2 border-[#DCE5DF] bg-white px-5 text-[15.5px] font-semibold text-[#14261B] outline-none transition focus:border-[#00A859] focus:ring-2 focus:ring-[#00A859]/15"
              >
                {MOCK_STORE_PRODUCTS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} · {p.brand}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={handleAddProduct}
                className="h-[56px] shrink-0 rounded-full bg-[#007A37] px-7 text-[15.5px] font-bold text-white shadow-xs transition hover:bg-[#00662E]"
              >
                Add to basket
              </button>
            </div>

            {/* Basket Items List */}
            {items.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#D1D5DB] bg-white p-10 text-center">
                <p className="text-base font-bold text-[#14261B]">
                  Your basket is empty
                </p>
                <p className="mt-1 text-sm text-[#6B7280]">
                  Add a product above or explore the store to start building your
                  weekly basket.
                </p>
                <Link
                  href={ROUTES.store.root}
                  className="mt-4 inline-block rounded-full bg-[#007A37] px-5 py-2 text-xs font-bold text-white hover:bg-[#00662E]"
                >
                  Explore Store
                </Link>
              </div>
            ) : (
              <div className="space-y-3.5">
                {items.map((item) => (
                  <BasketItemRow
                    key={item.product.id}
                    item={item}
                    member={selectedMember}
                    preferBestValue={preferBestValue}
                    onUpdateQty={handleUpdateQty}
                    onSwapProduct={handleSwapProduct}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Right Column: Sticky Basket Summary */}
          <BasketSummaryCard
            items={items}
            member={selectedMember}
            totalItems={metrics.totalItems}
            totalPrice={metrics.totalPrice}
            currentScore={metrics.currentScore}
            projectedScore={metrics.projectedScore}
            swapCount={metrics.swapCount}
            flaggedCount={metrics.flaggedCount}
            preferBestValue={preferBestValue}
            onToggleBestValue={() => setPreferBestValue(!preferBestValue)}
            onApplyAllSwaps={handleApplyAllSwaps}
          />
        </div>
      </div>
    </main>
  );
}

