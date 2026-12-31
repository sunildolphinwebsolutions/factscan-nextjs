"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Loader2,
  MoreVertical,
  Plus,
  Sparkles,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { useExploreStore } from "@/store/useExploreStore";
import { getGradeMeta } from "@/components/explore-store/storeService";
import ProductPackThumbnail from "@/components/explore-store/ProductPackThumbnail";
import { ROUTES } from "@/lib/routes";
import { StoreProduct } from "@/components/explore-store/types";
import {
  createCustomerList,
  CustomerListItem,
  CustomerListItemsData,
  CustomerListProduct,
  CustomerListRecommendationsData,
  getCustomerListItems,
  getCustomerListRecommendations,
  getCustomerLists,
  removeCustomerList,
  removeCustomerListItems,
} from "@/services/customer.service";

type ActiveTab = "products" | "recommendation";

function VegIndicator({ dietMark }: { dietMark?: "veg" | "nonveg" | null }) {
  if (dietMark === null) return null;
  const color = dietMark === "nonveg" ? "#DC2626" : "#15803D";
  return (
    <span
      className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[3px] border bg-white"
      style={{ borderColor: color }}
      title={dietMark === "nonveg" ? "Non-vegetarian" : "Vegetarian"}
    >
      <span
        className="h-2 w-2 rounded-full"
        style={{ backgroundColor: color }}
      />
    </span>
  );
}

function mapDietMark(diet: string | null | undefined): "veg" | "nonveg" | null {
  if (!diet) return null;
  const normalized = diet.toLowerCase();
  if (normalized === "vg" || normalized === "veg") return "veg";
  if (normalized === "nv" || normalized === "nonveg" || normalized === "non-veg") {
    return "nonveg";
  }
  return null;
}

function normalizeGrade(
  grade: string | null | undefined
): StoreProduct["grade"] {
  const upper = (grade ?? "C").toUpperCase();
  if (upper === "A" || upper === "B" || upper === "C" || upper === "D" || upper === "E") {
    return upper;
  }
  return "C";
}

function mapCustomerProductToStoreProduct(
  item: CustomerListProduct
): StoreProduct {
  const numericScore =
    typeof item.score_in === "number"
      ? item.score_in
      : Number.parseInt(String(item.score_in ?? "0"), 10) || 0;
  return {
    id: String(item.id),
    name: item.name,
    brand: item.brand,
    weight: item.weight ?? "",
    score: numericScore,
    grade: normalizeGrade(item.grade_in),
    dietMark: mapDietMark(item.diet),
    isSwadeshi: item.is_swadeshi,
    category: "Beverages & Juices",
    images: item.front_img ? [item.front_img] : [],
  } as unknown as StoreProduct;
}

export default function FavoritesPageClient() {
  const toggleProductInList = useExploreStore(
    (state) => state.toggleProductInList
  );

  const [lists, setLists] = useState<CustomerListItem[]>([]);
  const [hideCreateButton, setHideCreateButton] = useState(false);
  const [listsLoading, setListsLoading] = useState(true);
  const [listsError, setListsError] = useState<string | null>(null);

  const [selectedListId, setSelectedListId] = useState<number | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [listItemsData, setListItemsData] =
    useState<CustomerListItemsData | null>(null);
  const [itemsLoading, setItemsLoading] = useState(false);
  const [itemsError, setItemsError] = useState<string | null>(null);
  const [removingItemId, setRemovingItemId] = useState<number | null>(null);
  const [deletingListId, setDeletingListId] = useState<number | null>(null);
  const [listToDelete, setListToDelete] = useState<CustomerListItem | null>(
    null
  );

  const [recPage, setRecPage] = useState(1);
  const [recommendationsData, setRecommendationsData] =
    useState<CustomerListRecommendationsData | null>(null);
  const [recLoading, setRecLoading] = useState(false);
  const [recError, setRecError] = useState<string | null>(null);

  const [mobileView, setMobileView] = useState<"lists" | "detail">("lists");
  const [activeTab, setActiveTab] = useState<ActiveTab>("products");
  const [isCreating, setIsCreating] = useState(false);
  const [newListName, setNewListName] = useState("");
  const [creatingSubmitting, setCreatingSubmitting] = useState(false);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [recIndices, setRecIndices] = useState<Record<string, number>>({});

  useEffect(() => {
    void useExploreStore.persist.rehydrate();
  }, []);

  const loadLists = useCallback(async (signal?: AbortSignal) => {
    setListsLoading(true);
    setListsError(null);
    try {
      const data = await getCustomerLists(signal);
      setLists(data.lists);
      setHideCreateButton(data.hide_create_button);
      setSelectedListId((prev) => {
        if (prev !== null && data.lists.some((l) => l.id === prev)) {
          return prev;
        }
        return data.lists[0]?.id ?? null;
      });
    } catch (err) {
      if (signal?.aborted || (err as Error)?.name === "AbortError") return;
      setListsError(
        err instanceof Error ? err.message : "We couldn't load your lists."
      );
    } finally {
      if (!signal?.aborted) setListsLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadLists(controller.signal);
    return () => controller.abort();
  }, [loadLists]);

  const loadListItems = useCallback(
    async (listId: number, page: number, signal?: AbortSignal) => {
      setItemsLoading(true);
      setItemsError(null);
      try {
        const data = await getCustomerListItems(
          listId,
          { page, per_page: 10 },
          signal
        );
        setListItemsData(data);
      } catch (err) {
        if (signal?.aborted || (err as Error)?.name === "AbortError") return;
        setItemsError(
          err instanceof Error
            ? err.message
            : "We couldn't load the products in this list."
        );
      } finally {
        if (!signal?.aborted) setItemsLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    if (selectedListId === null) {
      setListItemsData(null);
      return;
    }
    const controller = new AbortController();
    void loadListItems(selectedListId, currentPage, controller.signal);
    return () => controller.abort();
  }, [selectedListId, currentPage, loadListItems]);

  const loadRecommendations = useCallback(
    async (listId: number, page: number, signal?: AbortSignal) => {
      setRecLoading(true);
      setRecError(null);
      try {
        const data = await getCustomerListRecommendations(
          listId,
          { page, per_page: 10 },
          signal
        );
        setRecommendationsData(data);
      } catch (err) {
        if (signal?.aborted || (err as Error)?.name === "AbortError") return;
        setRecError(
          err instanceof Error
            ? err.message
            : "We couldn't load recommendations for this list."
        );
      } finally {
        if (!signal?.aborted) setRecLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    if (selectedListId === null || activeTab !== "recommendation") {
      return;
    }
    const controller = new AbortController();
    void loadRecommendations(selectedListId, recPage, controller.signal);
    return () => controller.abort();
  }, [selectedListId, recPage, activeTab, loadRecommendations]);

  const activeList =
    lists.find((l) => l.id === selectedListId) ?? lists[0] ?? null;

  const listItems = useMemo(
    () => listItemsData?.list_items ?? [],
    [listItemsData]
  );

  const handleRemoveListItem = async (
    listItemId: number,
    productId: number
  ) => {
    if (!activeList || removingItemId === listItemId) return;
    setRemovingItemId(listItemId);
    setItemsError(null);
    try {
      await removeCustomerListItems({ list_item_ids: [listItemId] });
      setListItemsData((prev) => {
        if (!prev) return prev;
        const nextCount = Math.max(0, prev.total_items_count - 1);
        return {
          ...prev,
          total_items_count: nextCount,
          total_items_text: `${nextCount} ${nextCount === 1 ? "item" : "items"}`,
          list_items: prev.list_items.filter((entry) => entry.id !== listItemId),
        };
      });
      setLists((prev) =>
        prev.map((list) => {
          if (list.id !== activeList.id) return list;
          const nextCount = Math.max(0, list.total_items_count - 1);
          return {
            ...list,
            total_items_count: nextCount,
            total_items_text: `${nextCount} ${nextCount === 1 ? "item" : "items"}`,
          };
        })
      );
      toggleProductInList(String(activeList.id), String(productId));
      setOpenMenuId(null);
      setListToDelete(null);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "We couldn't remove the item from the list. Please try again.";
      setItemsError(message);
    } finally {
      setRemovingItemId(null);
    }
  };

  const handleDeleteList = async (listId: number) => {
    if (deletingListId === listId) return;
    setDeletingListId(listId);
    setListsError(null);
    try {
      await removeCustomerList(listId);
      setLists((prev) => {
        const remaining = prev.filter((list) => list.id !== listId);
        if (selectedListId === listId) {
          setSelectedListId(remaining[0]?.id ?? null);
          setCurrentPage(1);
        }
        return remaining;
      });
      setOpenMenuId(null);
      setListToDelete(null);
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "We couldn't delete the list. Please try again.";
      setListsError(message);
    } finally {
      setDeletingListId(null);
    }
  };

  const handleCreateList = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newListName.trim();
    if (!trimmed || creatingSubmitting) return;
    setCreatingSubmitting(true);
    try {
      const created = await createCustomerList(trimmed);
      setNewListName("");
      setIsCreating(false);
      await loadLists();
      setSelectedListId(created.id);
      setCurrentPage(1);
    } catch {
      // Keep form open if creation fails
    } finally {
      setCreatingSubmitting(false);
    }
  };

  return (
    <div className="w-full flex-1 bg-[#F8FAF9]">
      <main className="mx-auto w-full max-w-[1248px] px-4 py-8 sm:px-6 sm:py-10">
        {/* Top Page Title */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-black tracking-tight text-[#14261B] sm:text-3xl">
              My List
            </h1>
            <p className="mt-1 text-sm font-medium text-[#55695D]">
              Manage your saved products and discover healthier swaps.
            </p>
          </div>
        </div>

        {/* Web Master-Detail Layout (stacked/stepped on mobile, 2-col on lg+) */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Column: My List (Create + List Cards) */}
          <aside
            className={`lg:col-span-4 ${
              mobileView === "detail" ? "hidden lg:block" : "block"
            }`}
          >
            <div className="rounded-3xl border border-[#E6EEE9] bg-white p-4 shadow-2xs sm:p-5">
              {/* Create a new list */}
              {!hideCreateButton &&
                (!isCreating ? (
                  <button
                    type="button"
                    onClick={() => setIsCreating(true)}
                    className="flex w-full cursor-pointer items-center gap-3.5 rounded-2xl p-2 text-left transition hover:bg-[#F4FBF6]"
                  >
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border-2 border-dashed border-[#00A859] bg-[#F4FBF6] text-[#00A859]">
                      <Plus size={22} strokeWidth={2.5} aria-hidden="true" />
                    </span>
                    <span className="text-base font-bold text-[#14261B]">
                      Create a new list
                    </span>
                  </button>
                ) : (
                  <form
                    onSubmit={handleCreateList}
                    className="rounded-2xl border border-[#00A859] bg-[#F4FBF6] p-3"
                  >
                    <input
                      type="text"
                      value={newListName}
                      onChange={(e) => setNewListName(e.target.value)}
                      placeholder="Enter list name..."
                      autoFocus
                      className="w-full rounded-lg border border-[#DCE5DF] bg-white px-3 py-2 text-sm font-semibold text-[#14261B] placeholder:text-[#7A867E] outline-none focus:border-[#00A859]"
                    />
                    <div className="mt-2.5 flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setIsCreating(false);
                          setNewListName("");
                        }}
                        className="cursor-pointer rounded-lg px-3 py-1.5 text-xs font-bold text-[#4A5E52] hover:bg-white"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={!newListName.trim() || creatingSubmitting}
                        className="cursor-pointer rounded-lg bg-[#00A859] px-3.5 py-1.5 text-xs font-extrabold text-white transition hover:bg-[#00843A] disabled:opacity-45"
                      >
                        {creatingSubmitting ? "Creating..." : "Create"}
                      </button>
                    </div>
                  </form>
                ))}

              {/* Saved Lists */}
              <div className="mt-3 space-y-2.5">
                {listsLoading ? (
                  <div className="flex items-center justify-center py-8 text-sm font-medium text-[#6E7D73]">
                    <Loader2 className="mr-2 h-4 w-4 animate-spin text-[#00A859]" />
                    Loading lists...
                  </div>
                ) : listsError ? (
                  <div className="rounded-2xl border border-[#FECACA] bg-[#FEF2F2] p-4 text-center">
                    <p className="text-xs font-semibold text-[#B91C1C]">
                      {listsError}
                    </p>
                    <button
                      type="button"
                      onClick={() => void loadLists()}
                      className="mt-2 cursor-pointer text-xs font-extrabold text-[#00A859] hover:underline"
                    >
                      Try again
                    </button>
                  </div>
                ) : (
                  lists.map((list) => {
                    const isActive = list.id === activeList?.id;
                    return (
                      <div
                        key={list.id}
                        className={`flex w-full items-center gap-2 rounded-2xl border p-3 transition ${
                          isActive
                            ? "border-[#CFE5D7] bg-[#EEF7F1]"
                            : "border-transparent bg-[#F6F9F7] hover:border-[#DCE5DF] hover:bg-[#EFF5F1]"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedListId(list.id);
                            setCurrentPage(1);
                            setMobileView("detail");
                            setOpenMenuId(null);
      setListToDelete(null);
                          }}
                          className="flex min-w-0 flex-1 cursor-pointer items-center gap-3.5 text-left"
                        >
                          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white shadow-2xs">
                            <Star
                              size={20}
                              className="fill-[#00A859] text-[#00A859]"
                              aria-hidden="true"
                            />
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-bold text-[#14261B]">
                              {list.name}
                            </p>
                            <p className="text-xs font-medium text-[#6E7D73]">
                              {list.total_items_text}
                            </p>
                          </div>
                        </button>
                        {!list.is_favourite && (
                          <button
                            type="button"
                            onClick={() => setListToDelete(list)}
                            disabled={deletingListId === list.id}
                            aria-label={`Delete ${list.name} list`}
                            title="Delete list"
                            className="grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-lg text-[#6E7D73] transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <Trash2 size={15} />
                          </button>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </aside>

          {/* Right Column: Active List Detail */}
          <section
            className={`lg:col-span-8 ${
              mobileView === "lists" ? "hidden lg:block" : "block"
            }`}
          >
            <div className="rounded-3xl border border-[#E6EEE9] bg-white p-4 shadow-2xs sm:p-6">
              {/* List Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EEF3F0] pb-4">
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setMobileView("lists")}
                    aria-label="Back to My List"
                    className="grid h-9 w-9 cursor-pointer place-items-center rounded-xl border border-[#DCE5DF] bg-[#F8FAF9] text-[#14261B] transition hover:bg-[#EAF8EF] lg:hidden"
                  >
                    <ArrowRight size={18} className="rotate-180" />
                  </button>
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#EAF8EF] text-[#00A859]">
                    <Star
                      size={18}
                      className="fill-[#00A859]"
                      aria-hidden="true"
                    />
                  </span>
                  <div>
                    <h2 className="text-lg font-black text-[#14261B] sm:text-xl">
                      {listItemsData?.name ?? activeList?.name ?? "Favourite"}
                    </h2>
                    <p className="text-xs font-medium text-[#6E7D73]">
                      {listItemsData?.total_items_count ??
                        activeList?.total_items_count ??
                        0}{" "}
                      {(listItemsData?.total_items_count ??
                        activeList?.total_items_count ??
                        0) === 1
                        ? "product"
                        : "products"}{" "}
                      saved
                    </p>
                  </div>
                </div>
              </div>

              {/* Segmented Toggle: Products | Recommendation */}
              <div className="mt-5 grid grid-cols-2 rounded-2xl bg-[#F0F7F2] p-1">
                <button
                  type="button"
                  onClick={() => setActiveTab("products")}
                  className={`cursor-pointer truncate rounded-xl px-2 py-2 text-xs font-extrabold transition sm:py-2.5 sm:text-sm ${
                    activeTab === "products"
                      ? "bg-[#00A859] text-white shadow-xs"
                      : "text-[#00A859] hover:bg-white/60"
                  }`}
                >
                  Products
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("recommendation")}
                  className={`cursor-pointer truncate rounded-xl px-2 py-2 text-xs font-extrabold transition sm:py-2.5 sm:text-sm ${
                    activeTab === "recommendation"
                      ? "bg-[#00A859] text-white shadow-xs"
                      : "text-[#00A859] hover:bg-white/60"
                  }`}
                >
                  Recommendation
                </button>
              </div>

              {/* Content */}
              {itemsLoading ? (
                <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-[#EEF3F0] bg-[#F8FAF9] px-6 py-16 text-center">
                  <Loader2 className="h-7 w-7 animate-spin text-[#00A859]" />
                  <p className="mt-3 text-sm font-semibold text-[#55695D]">
                    Loading products...
                  </p>
                </div>
              ) : itemsError ? (
                <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-[#FECACA] bg-[#FEF2F2] px-6 py-12 text-center">
                  <p className="text-sm font-bold text-[#B91C1C]">
                    {itemsError}
                  </p>
                  {selectedListId !== null && (
                    <button
                      type="button"
                      onClick={() =>
                        void loadListItems(selectedListId, currentPage)
                      }
                      className="mt-4 cursor-pointer rounded-xl bg-[#00A859] px-4 py-2 text-xs font-extrabold text-white transition hover:bg-[#00843A]"
                    >
                      Try again
                    </button>
                  )}
                </div>
              ) : listItems.length === 0 ? (
                <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-dashed border-[#CFE5D7] bg-[#F4FBF6] px-6 py-14 text-center">
                  <div className="grid h-14 w-14 place-items-center rounded-2xl bg-[#EAF8EF] text-[#00A859]">
                    <Star size={26} aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-lg font-black text-[#14261B]">
                    No products in &ldquo;{activeList?.name ?? "this list"}&rdquo; yet
                  </h3>
                  <p className="mt-1 max-w-md text-sm font-medium text-[#55695D]">
                    Tap the heart or save icon on any product in the Explore
                    Store to add it to this list.
                  </p>
                  <Link
                    href={ROUTES.store.root}
                    className="mt-5 inline-flex items-center rounded-xl bg-[#00A859] px-5 py-2.5 text-sm font-extrabold text-white transition hover:bg-[#00843A]"
                  >
                    Explore Store
                  </Link>
                </div>
              ) : activeTab === "products" ? (
                /* Products Tab */
                <>
                  <div className="mt-5 divide-y divide-[#EEF3F0]">
                    {listItems.map((item) => {
                      const { product } = item;
                      const grade = normalizeGrade(product.grade_in);
                      const gradeMeta = getGradeMeta(grade);
                      const dietMark = mapDietMark(product.diet);
                      const itemKey = String(item.id);
                      const isMenuOpen = openMenuId === itemKey;
                      const productHref = ROUTES.store.product(
                        String(product.id)
                      );

                      return (
                        <div
                          key={item.id}
                          className="relative flex items-start gap-3 py-3.5 first:pt-2 last:pb-2 sm:gap-4 sm:py-4"
                        >
                          {/* Thumbnail with Veg Indicator */}
                          <Link
                            href={productHref}
                            className="relative grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-xl border border-[#EEF3F0] bg-[#F8FAF9] p-1 sm:h-24 sm:w-24 sm:rounded-2xl sm:p-1.5"
                          >
                            {product.front_img ? (
                              <img
                                src={product.front_img}
                                alt={product.name}
                                className="h-full w-full object-contain"
                              />
                            ) : (
                              <span className="text-[11px] font-bold text-[#94A39B] sm:text-xs">
                                No image
                              </span>
                            )}
                            <span className="absolute top-1 right-1 sm:top-1.5 sm:right-1.5">
                              <VegIndicator dietMark={dietMark} />
                            </span>
                          </Link>

                          {/* Product Info */}
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              {product.weight && (
                                <span className="rounded-md bg-[#F2F4F3] px-2 py-0.5 text-[11px] font-bold text-[#4A5E52]">
                                  {product.weight}
                                </span>
                              )}
                              {product.brand && (
                                <span className="rounded-md bg-[#F2F4F3] px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-[#4A5E52]">
                                  {product.brand}
                                </span>
                              )}
                            </div>

                            <Link
                              href={productHref}
                              className="mt-1.5 block text-sm font-bold text-[#14261B] hover:text-[#00A859] sm:text-base"
                            >
                              {product.name}
                            </Link>

                            {/* Score | Rating | Grade Badge */}
                            <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
                              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4A5E52] sm:text-sm">
                                <span
                                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                                  style={{ backgroundColor: gradeMeta.bgColor }}
                                />
                                <span>{product.score_in}/100</span>
                              </span>
                              <span className="hidden text-[#DCE5DF] sm:inline">|</span>
                              <span className="text-xs font-semibold text-[#55695D] sm:text-sm">
                                {product.quality || gradeMeta.label}
                              </span>
                              <span className="hidden text-[#DCE5DF] sm:inline">|</span>
                              <span
                                className="inline-flex flex-col items-center rounded-md px-2 py-0.5 text-white shadow-2xs"
                                style={{ backgroundColor: gradeMeta.bgColor }}
                              >
                                <span className="text-[8px] font-bold uppercase tracking-wider opacity-90">
                                  GRADE
                                </span>
                                <span className="text-xs leading-none font-black">
                                  {grade}
                                </span>
                              </span>
                            </div>
                          </div>

                          {/* 3-dot Menu */}
                          <div className="relative shrink-0">
                            <button
                              type="button"
                              onClick={() =>
                                setOpenMenuId(isMenuOpen ? null : itemKey)
                              }
                              aria-label="Product options"
                              className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg text-[#55695D] transition hover:bg-[#F2F4F3] hover:text-[#14261B]"
                            >
                              <MoreVertical size={18} />
                            </button>

                            {isMenuOpen && (
                              <div className="absolute top-9 right-0 z-20 w-44 rounded-xl border border-[#E6EEE9] bg-white p-1.5 shadow-lg">
                                <Link
                                  href={productHref}
                                  className="block rounded-lg px-3 py-2 text-xs font-bold text-[#14261B] hover:bg-[#F4FBF6]"
                                >
                                  View product details
                                </Link>
                                <button
                                  type="button"
                                  disabled={removingItemId === item.id}
                                  onClick={() =>
                                    void handleRemoveListItem(item.id, product.id)
                                  }
                                  className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-bold text-[#DC2626] hover:bg-[#FEF2F2] disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                  <Trash2 size={13} />
                                  <span>
                                    {removingItemId === item.id
                                      ? "Removing..."
                                      : "Remove from list"}
                                  </span>
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Pagination */}
                  {listItemsData && listItemsData.pagination.last_page > 1 && (
                    <div className="mt-6 flex items-center justify-between border-t border-[#EEF3F0] pt-4">
                      <button
                        type="button"
                        disabled={!listItemsData.pagination.has_prev_page}
                        onClick={() =>
                          setCurrentPage((p) => Math.max(1, p - 1))
                        }
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#DCE5DF] bg-white px-3.5 py-2 text-xs font-bold text-[#14261B] transition hover:bg-[#F4FBF6] disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        <ChevronLeft size={15} />
                        <span>Previous</span>
                      </button>

                      <span className="text-xs font-semibold text-[#55695D]">
                        Page {listItemsData.pagination.current_page} of{" "}
                        {listItemsData.pagination.last_page}
                      </span>

                      <button
                        type="button"
                        disabled={!listItemsData.pagination.has_next_page}
                        onClick={() => setCurrentPage((p) => p + 1)}
                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#DCE5DF] bg-white px-3.5 py-2 text-xs font-bold text-[#14261B] transition hover:bg-[#F4FBF6] disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        <span>Next</span>
                        <ChevronRight size={15} />
                      </button>
                    </div>
                  )}
                </>
              ) : (
                /* Recommendation Tab */
                <div className="mt-5 space-y-5">
                  {recLoading ? (
                    <div className="flex items-center justify-center py-12 text-sm text-[#6B7D72]">
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Loading recommendations...
                    </div>
                  ) : recError ? (
                    <div className="rounded-2xl border border-[#F3E8E8] bg-[#FEF2F2] p-6 text-center text-sm font-medium text-[#DC2626]">
                      {recError}
                    </div>
                  ) : !recommendationsData ||
                    recommendationsData.products.length === 0 ? (
                    <div className="rounded-2xl border border-[#EEF3F0] bg-[#FAFDFB] p-8 text-center">
                      <Sparkles className="mx-auto mb-2 h-6 w-6 text-[#00A859]" />
                      <p className="text-sm font-bold text-[#14261B]">
                        No recommendations available
                      </p>
                      <p className="mt-1 text-xs text-[#6B7D72]">
                        Nothing in this list currently has a better-rated
                        alternative.
                      </p>
                    </div>
                  ) : (
                    <>
                      {recommendationsData.products.map((entry) => {
                        const product = mapCustomerProductToStoreProduct(
                          entry.original_item
                        );
                        const currentMeta = getGradeMeta(product.grade);
                        const alternatives = entry.recommended_item.map(
                          mapCustomerProductToStoreProduct
                        );
                        const activeIdx = recIndices[product.id] ?? 0;
                        const recommended = alternatives[activeIdx];

                        if (!recommended) return null;

                        return (
                          <div
                            key={product.id}
                            className="rounded-2xl border border-[#EEF3F0] bg-[#FAFDFB] p-4"
                          >
                            <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-stretch gap-2 sm:gap-3">
                              {/* Left Card: Current Product (Red X) */}
                              <Link
                                href={ROUTES.store.product(product.id)}
                                className="relative flex min-w-0 flex-col rounded-2xl border border-[#F3E8E8] bg-white p-2.5 transition hover:border-[#E5CACA] sm:p-3.5"
                              >
                                <div className="flex items-center justify-between">
                                  <VegIndicator dietMark={product.dietMark} />
                                  <span className="grid h-6 w-6 place-items-center rounded-full bg-[#FEF2F2] text-[#DC2626]">
                                    <X size={14} strokeWidth={3} />
                                  </span>
                                </div>

                                <div className="my-2.5 grid h-20 place-items-center">
                                  <ProductPackThumbnail
                                    product={product}
                                    size="sm"
                                  />
                                </div>

                                <div className="flex flex-wrap items-center gap-1.5">
                                  {product.weight && (
                                    <span className="rounded bg-[#F2F4F3] px-1.5 py-0.5 text-[10px] font-bold text-[#4A5E52]">
                                      {product.weight}
                                    </span>
                                  )}
                                  <span className="truncate rounded bg-[#F2F4F3] px-1.5 py-0.5 text-[10px] font-extrabold uppercase text-[#4A5E52]">
                                    {product.brand}
                                  </span>
                                </div>

                                <p className="mt-1.5 line-clamp-2 text-sm font-bold text-[#14261B]">
                                  {product.name}
                                </p>

                                <div className="mt-2 flex items-center gap-2 text-xs font-bold text-[#55695D]">
                                  <span
                                    className="h-2.5 w-2.5 rounded-full"
                                    style={{
                                      backgroundColor: currentMeta.bgColor,
                                    }}
                                  />
                                  <span>{product.score}/100</span>
                                  <span className="text-[#DCE5DF]">|</span>
                                  <span>{currentMeta.label}</span>
                                </div>
                              </Link>

                              {/* Center Arrow */}
                              <div className="flex shrink-0 items-center justify-center">
                                <span className="grid h-7 w-7 place-items-center rounded-full bg-white text-[#14261B] shadow-xs sm:h-8 sm:w-8">
                                  <ArrowRight size={15} />
                                </span>
                              </div>

                              {/* Right Card: Recommended Alternative (Green Check) */}
                              <div className="flex min-w-0 flex-col">
                                <Link
                                  href={ROUTES.store.product(recommended.id)}
                                  className="relative flex flex-1 flex-col rounded-2xl border border-[#CFE5D7] bg-[#EAF8EF] p-2.5 transition hover:border-[#00A859] sm:p-3.5"
                                >
                                  <div className="flex items-center justify-between">
                                    <VegIndicator
                                      dietMark={recommended.dietMark}
                                    />
                                    <span className="grid h-6 w-6 place-items-center rounded-full bg-[#00A859] text-white">
                                      <Check size={14} strokeWidth={3} />
                                    </span>
                                  </div>

                                  <div className="my-2.5 grid h-20 place-items-center">
                                    <ProductPackThumbnail
                                      product={recommended}
                                      size="sm"
                                    />
                                  </div>

                                  <div className="flex flex-wrap items-center gap-1.5">
                                    {recommended.weight && (
                                      <span className="rounded bg-white/80 px-1.5 py-0.5 text-[10px] font-bold text-[#4A5E52]">
                                        {recommended.weight}
                                      </span>
                                    )}
                                    <span className="truncate rounded bg-white/80 px-1.5 py-0.5 text-[10px] font-extrabold uppercase text-[#4A5E52]">
                                      {recommended.brand}
                                    </span>
                                  </div>

                                  <p className="mt-1.5 line-clamp-2 text-sm font-bold text-[#14261B]">
                                    {recommended.name}
                                  </p>

                                  <div className="mt-2 flex items-center gap-2 text-xs font-bold text-[#14261B]">
                                    <span
                                      className="h-2.5 w-2.5 rounded-full"
                                      style={{
                                        backgroundColor: getGradeMeta(
                                          recommended.grade
                                        ).bgColor,
                                      }}
                                    />
                                    <span>{recommended.score}/100</span>
                                    <span className="text-[#B8D4C2]">|</span>
                                    <span>
                                      {getGradeMeta(recommended.grade).label}
                                    </span>
                                  </div>
                                </Link>

                                {/* Pagination Dots for Multiple Recommendations */}
                                {alternatives.length > 1 && (
                                  <div className="mt-2.5 flex items-center justify-center gap-1.5">
                                    {alternatives.map((alt, idx) => (
                                      <button
                                        key={alt.id}
                                        type="button"
                                        aria-label={`Recommendation ${idx + 1}`}
                                        onClick={() =>
                                          setRecIndices((prev) => ({
                                            ...prev,
                                            [product.id]: idx,
                                          }))
                                        }
                                        className={`h-2 cursor-pointer rounded-full transition-all ${
                                          idx === activeIdx
                                            ? "w-4 bg-[#14261B]"
                                            : "w-2 bg-[#CBD5CF] hover:bg-[#94A39B]"
                                        }`}
                                      />
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}

                      {recommendationsData.pagination.last_page > 1 && (
                        <div className="flex items-center justify-between pt-2">
                          <button
                            type="button"
                            disabled={
                              !recommendationsData.pagination.has_prev_page
                            }
                            onClick={() =>
                              setRecPage((p) => Math.max(1, p - 1))
                            }
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#DCE5DF] bg-white px-3.5 py-2 text-xs font-bold text-[#14261B] transition hover:bg-[#F4FBF6] disabled:cursor-not-allowed disabled:opacity-45"
                          >
                            <ChevronLeft size={15} />
                            <span>Previous</span>
                          </button>
                          <span className="text-xs font-semibold text-[#6B7D72]">
                            Page {recommendationsData.pagination.current_page}{" "}
                            of {recommendationsData.pagination.last_page}
                          </span>
                          <button
                            type="button"
                            disabled={
                              !recommendationsData.pagination.has_next_page
                            }
                            onClick={() => setRecPage((p) => p + 1)}
                            className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#DCE5DF] bg-white px-3.5 py-2 text-xs font-bold text-[#14261B] transition hover:bg-[#F4FBF6] disabled:cursor-not-allowed disabled:opacity-45"
                          >
                            <span>Next</span>
                            <ChevronRight size={15} />
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>
          </section>
        </div>
      </main>

      {listToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-[2px]"
          onClick={() => {
            if (deletingListId !== listToDelete.id) {
              setListToDelete(null);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-list-modal-title"
            className="w-full max-w-sm rounded-2xl border border-[#E6EEE9] bg-white p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-red-50 text-red-600">
                <Trash2 size={18} />
              </div>
              <button
                type="button"
                aria-label="Close modal"
                disabled={deletingListId === listToDelete.id}
                onClick={() => setListToDelete(null)}
                className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg text-[#6E7D73] transition hover:bg-[#F3F6F4] hover:text-[#14261B] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <X size={18} />
              </button>
            </div>

            <h2
              id="delete-list-modal-title"
              className="mt-3.5 text-base font-bold text-[#14261B]"
            >
              Delete &ldquo;{listToDelete.name}&rdquo;?
            </h2>
            <p className="mt-1 text-sm text-[#5E7065]">
              This list will be permanently removed.
            </p>

            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={deletingListId === listToDelete.id}
                onClick={() => setListToDelete(null)}
                className="cursor-pointer rounded-xl border border-[#DCE5DF] bg-white px-4 py-2.5 text-sm font-bold text-[#14261B] transition hover:bg-[#F8FAF9] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deletingListId === listToDelete.id}
                onClick={() => void handleDeleteList(listToDelete.id)}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deletingListId === listToDelete.id && (
                  <Loader2 size={15} className="animate-spin" />
                )}
                <span>
                  {deletingListId === listToDelete.id
                    ? "Deleting..."
                    : "Delete"}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
