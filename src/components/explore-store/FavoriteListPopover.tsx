"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { StoreProduct } from "./types";
import ProductPackThumbnail from "./ProductPackThumbnail";
import { useExploreStore } from "@/store/useExploreStore";
import { useAuthSession } from "@/hooks/useAuthSession";
import {
  addCustomerListItems,
  createCustomerList,
  getCustomerLists,
  type CustomerListItem,
} from "@/services/customer.service";

interface FavoriteListPopoverProps {
  product: StoreProduct;
  isOpen: boolean;
  onClose: () => void;
}

function HeartIcon({
  filled,
  className = "h-4 w-4",
}: {
  filled?: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
    </svg>
  );
}

export function FavoriteListPopover({
  product,
  isOpen,
  onClose,
}: FavoriteListPopoverProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [newListName, setNewListName] = useState("");
  const [loginPrompt, setLoginPrompt] = useState(false);
  const [remoteLists, setRemoteLists] = useState<CustomerListItem[] | null>(
    null
  );
  const [hideCreateButton, setHideCreateButton] = useState(false);
  const [isLoadingLists, setIsLoadingLists] = useState(false);
  const [isSubmittingList, setIsSubmittingList] = useState(false);
  const [isSavingDone, setIsSavingDone] = useState(false);
  const [pendingChecked, setPendingChecked] = useState<Record<string, boolean>>({});
  const [listsError, setListsError] = useState<string | null>(null);

  const { isAuthenticated, isLoaded: isSessionLoaded } = useAuthSession();

  const favoriteLists = useExploreStore((state) => state.favoriteLists);
  const toggleProductInList = useExploreStore(
    (state) => state.toggleProductInList
  );
  const createFavoriteList = useExploreStore(
    (state) => state.createFavoriteList
  );

  const isSavedInAny = favoriteLists.some((list) =>
    list.productIds.includes(product.id)
  );

  useEffect(() => {
    if (!isOpen) {
      setIsCreating(false);
      setNewListName("");
      setLoginPrompt(false);
      setPendingChecked({});
      setIsSavingDone(false);
      setListsError(null);
      return;
    }
    function handleClickOutside(event: MouseEvent) {
      if (
        modalRef.current &&
        !modalRef.current.contains(event.target as Node)
      ) {
        onClose();
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen || !isSessionLoaded) return;
    if (!isAuthenticated) {
      setRemoteLists(null);
      setHideCreateButton(false);
      setListsError(null);
      return;
    }

    const controller = new AbortController();
    setIsLoadingLists(true);
    setListsError(null);

    getCustomerLists(controller.signal)
      .then((data) => {
        setRemoteLists(data.lists);
        setHideCreateButton(Boolean(data.hide_create_button));
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        const message =
          err instanceof Error ? err.message : "Could not load your lists.";
        setListsError(message);
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoadingLists(false);
        }
      });

    return () => controller.abort();
  }, [isOpen, isSessionLoaded, isAuthenticated]);

  if (!isOpen) return null;

  const handleCreateList = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      setLoginPrompt(true);
      setIsCreating(false);
      return;
    }
    const trimmed = newListName.trim();
    if (!trimmed || isSubmittingList) return;

    setIsSubmittingList(true);
    setListsError(null);
    try {
      const created = await createCustomerList(trimmed);
      setRemoteLists((prev) => {
        if (!prev) {
          return [
            {
              id: created.id,
              name: created.name,
              is_favourite: false,
              total_items_text: "0 items",
              total_items_count: 0,
            },
          ];
        }
        if (prev.some((l) => l.id === created.id)) return prev;
        const next = [
          ...prev,
          {
            id: created.id,
            name: created.name,
            is_favourite: false,
            total_items_text: "0 items",
            total_items_count: 0,
          },
        ];
        if (next.length >= 10) setHideCreateButton(true);
        return next;
      });
      setNewListName("");
      setIsCreating(false);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Could not create the list.";
      setListsError(message);
    } finally {
      setIsSubmittingList(false);
    }
  };

  const handleToggleList = (listId: string, currentlyChecked: boolean) => {
    setListsError(null);
    setPendingChecked((prev) => ({
      ...prev,
      [listId]: !currentlyChecked,
    }));
  };

  const handleDone = async () => {
    const changedEntries = Object.entries(pendingChecked);
    if (changedEntries.length === 0) {
      onClose();
      return;
    }

    if (!isAuthenticated) {
      for (const [listId, nextChecked] of changedEntries) {
        const list = displayLists.find((l) => l.id === listId);
        if (list && list.baseChecked !== nextChecked) {
          toggleProductInList(listId, product.id);
        }
      }
      onClose();
      return;
    }

    const numericProductId = Number(product.id);
    const newlyCheckedIds: string[] = [];
    const newlyCheckedNumericIds: number[] = [];
    const newlyUncheckedIds: string[] = [];

    for (const [listId, nextChecked] of changedEntries) {
      const list = displayLists.find((l) => l.id === listId);
      if (!list || list.baseChecked === nextChecked) continue;
      if (nextChecked) {
        newlyCheckedIds.push(listId);
        const numId = Number(listId);
        if (Number.isFinite(numId)) {
          newlyCheckedNumericIds.push(numId);
        }
      } else {
        newlyUncheckedIds.push(listId);
      }
    }

    if (
      newlyCheckedNumericIds.length > 0 &&
      Number.isFinite(numericProductId)
    ) {
      setIsSavingDone(true);
      setListsError(null);
      try {
        await addCustomerListItems({
          list_id: newlyCheckedNumericIds,
          product_id: [numericProductId],
        });
      } catch (err: unknown) {
        const message =
          err instanceof Error
            ? err.message
            : "Could not add product to the list.";
        setListsError(message);
        setIsSavingDone(false);
        return;
      }
      setIsSavingDone(false);
    }

    for (const listId of [...newlyCheckedIds, ...newlyUncheckedIds]) {
      toggleProductInList(listId, product.id);
    }
    onClose();
  };

  const guestFavouriteLists = favoriteLists.filter(
    (l) => l.id === "favourite" || l.name.toLowerCase() === "favourite"
  );
  const displayLists = (isAuthenticated
    ? remoteLists
      ? remoteLists.map((item) => {
          const localMatch =
            favoriteLists.find((l) => l.id === String(item.id)) ??
            favoriteLists.find((l) => l.name === item.name);
          const baseChecked = localMatch
            ? localMatch.productIds.includes(product.id)
            : false;
          return {
            id: String(item.id),
            name: item.name,
            itemsText: item.total_items_text,
            baseChecked,
          };
        })
      : favoriteLists.map((l) => ({
          id: l.id,
          name: l.name,
          itemsText: `${l.productIds.length} ${
            l.productIds.length === 1 ? "item" : "items"
          }`,
          baseChecked: l.productIds.includes(product.id),
        }))
    : (guestFavouriteLists.length > 0
        ? guestFavouriteLists.slice(0, 1)
        : [{ id: "favourite", name: "Favourite", productIds: [] }]
      ).map((l) => ({
        id: l.id,
        name: l.name,
        itemsText: `${l.productIds.length} ${
          l.productIds.length === 1 ? "item" : "items"
        }`,
        baseChecked: l.productIds.includes(product.id),
      }))
  ).map((l) => ({
    ...l,
    checked:
      l.id in pendingChecked ? pendingChecked[l.id] : l.baseChecked,
  }));

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-[#14261B]/35 p-3 backdrop-blur-[2px] sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Save product to list"
    >
      <div
        ref={modalRef}
        className="flex max-h-[85vh] w-full max-w-[380px] min-w-0 flex-col overflow-hidden rounded-[20px] border border-[#DCE5DF] bg-white p-4 shadow-2xl sm:max-w-[420px] sm:rounded-[22px] sm:p-5"
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <h3 className="text-[17px] font-black tracking-tight text-[#14261B]">
            Save to list
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid h-8 w-8 cursor-pointer place-items-center rounded-full bg-[#F2F5F3] text-sm font-bold text-[#4A5E52] transition hover:bg-[#E4ECE7] hover:text-[#14261B]"
          >
            ✕
          </button>
        </div>

        {/* Product Summary */}
        <div className="mt-3.5 flex items-center gap-3 rounded-2xl border border-[#CFE5D7] bg-[#F4FBF6] p-2.5">
          <div className="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-xl bg-white p-1 shadow-2xs">
            <ProductPackThumbnail product={product} size="sm" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[11px] font-extrabold uppercase tracking-wider text-[#00843A]">
              {product.brand}
            </p>
            <p className="line-clamp-1 text-[13.5px] font-bold text-[#14261B]">
              {product.name}
            </p>
          </div>
          <span
            className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${
              isSavedInAny
                ? "bg-[#FDECEC] text-[#E3262B]"
                : "bg-white text-[#9AA39D]"
            }`}
          >
            <HeartIcon filled={isSavedInAny} className="h-4 w-4" />
          </span>
        </div>

        {/* Inline Create New List */}
        {!hideCreateButton && (
          <>
            {loginPrompt ? (
              <div className="mt-3.5 flex items-center justify-between gap-2 rounded-xl border border-[#F3D2A2] bg-[#FFF9F0] px-3 py-2.5 text-[12.5px] font-semibold text-[#8A5300]">
                <span>Please login to create a new list.</span>
                <Link
                  href="/login"
                  className="shrink-0 rounded-lg bg-[#00843A] px-3 py-1 text-[12px] font-extrabold text-white transition hover:bg-[#0A5C2B]"
                >
                  Login
                </Link>
              </div>
            ) : isCreating ? (
              <form
                onSubmit={handleCreateList}
                className="mt-3.5 flex flex-col gap-2 rounded-xl border border-[#00843A] bg-[#F4FBF6] p-2 sm:flex-row sm:items-center sm:p-1.5"
              >
                <input
                  type="text"
                  value={newListName}
                  onChange={(e) => setNewListName(e.target.value)}
                  placeholder="List name (e.g. Breakfast)"
                  autoFocus
                  className="w-full min-w-0 bg-transparent px-2 py-1 text-[13.5px] font-semibold text-[#14261B] placeholder:text-[#7A867E] outline-none sm:flex-1 sm:px-2.5 sm:py-1.5"
                />
                <div className="flex shrink-0 items-center justify-end gap-1.5">
                  <button
                    type="submit"
                    disabled={!newListName.trim() || isSubmittingList}
                    className="cursor-pointer rounded-lg bg-[#00843A] px-3.5 py-1.5 text-[12.5px] font-extrabold text-white transition hover:bg-[#0A5C2B] disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    {isSubmittingList ? "Adding..." : "Add"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsCreating(false);
                      setNewListName("");
                    }}
                    className="cursor-pointer rounded-lg px-2 py-1.5 text-[12.5px] font-bold text-[#4A5E52] transition hover:bg-white"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => {
                  if (!isAuthenticated) {
                    setLoginPrompt(true);
                    return;
                  }
                  setIsCreating(true);
                }}
                className="mt-3.5 flex w-full cursor-pointer items-center gap-3 rounded-xl border border-dashed border-[#00843A]/50 bg-[#F4FBF6]/60 px-3 py-2.5 text-left transition hover:border-[#00843A] hover:bg-[#EAF8EF]"
              >
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[#00843A] text-base font-bold text-white">
                  +
                </span>
                <span className="text-[13.5px] font-extrabold text-[#00843A]">
                  Create a new list
                </span>
              </button>
            )}
          </>
        )}

        {listsError && (
          <p className="mt-2.5 rounded-lg bg-[#FDECEC] px-3 py-2 text-[12px] font-semibold text-[#B42318]">
            {listsError}
          </p>
        )}

        {/* Existing Lists */}
        <div className="mt-3 max-h-[38vh] space-y-1.5 overflow-y-auto pr-0.5">
          {isLoadingLists ? (
            <div className="py-4 text-center text-[13px] font-semibold text-[#6E7D73]">
              Loading lists...
            </div>
          ) : (
            displayLists.map((list) => {
              const checked = list.checked;
              return (
                <label
                  key={list.id}
                  className={`flex cursor-pointer items-center justify-between rounded-xl border px-3 py-2.5 transition ${
                    checked
                      ? "border-[#00843A]/40 bg-[#F4FBF6]"
                      : "border-[#E6EEE9] bg-white hover:bg-[#F8FAF9]"
                  }`}
                >
                  <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
                    <span
                      className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${
                        checked
                          ? "bg-[#00843A] text-white"
                          : "bg-[#F2F4F3] text-[#7A867E]"
                      }`}
                    >
                      <HeartIcon filled={checked} className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[14px] font-bold text-[#14261B]">
                        {list.name}
                      </div>
                      <div className="text-[11.5px] font-semibold text-[#6E7D73]">
                        {list.itemsText}
                      </div>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => handleToggleList(list.id, checked)}
                    className="ml-2 h-4 w-4 shrink-0 cursor-pointer rounded border-[#C8D3CC] accent-[#00843A]"
                  />
                </label>
              );
            })
          )}
        </div>

        {/* Done Button */}
        <button
          type="button"
          onClick={handleDone}
          disabled={isSavingDone}
          className="mt-4 w-full cursor-pointer rounded-xl bg-[#00843A] py-2.5 text-[14px] font-extrabold text-white transition hover:bg-[#0A5C2B] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSavingDone ? "Saving..." : "Done"}
        </button>
      </div>
    </div>
  );
}
