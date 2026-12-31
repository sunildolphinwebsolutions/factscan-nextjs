"use client";

import { useId, useState } from "react";
import type { ExploreStoreFilterCategoryNode } from "@/types/exploreStore";
import { LAST_CATEGORY_LEVEL } from "./categoryTree";

const COLLAPSED_COUNT = 5;
const FOCUS_CLASS =
  "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#007A37]";

interface CategoryFilterProps {
  /** Level 1 categories; only the selected path has `children`. */
  categories: ExploreStoreFilterCategoryNode[];
  /** From level 1 to the selected category; empty when none is selected. */
  selectedPath: ExploreStoreFilterCategoryNode[];
  /** The children of the selected category are on their way. */
  isLoadingChildren: boolean;
  /** The first list of categories is on its way. */
  isLoading: boolean;
  onSelect: (categoryId: number | undefined, level?: number) => void;
}

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`h-3.5 w-3.5 transition-transform duration-200 motion-reduce:transition-none ${
        open ? "rotate-90" : ""
      }`}
      aria-hidden="true"
    >
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

function SkeletonRows({ count }: { count: number }) {
  return (
    <div role="status" className="grid gap-0.5">
      <span className="sr-only">Loading categories</span>
      {Array.from({ length: count }, (_, idx) => (
        <span key={idx} className="flex h-9 items-center px-2">
          <span
            className="h-3 animate-pulse rounded bg-[#E2ECE6] motion-reduce:animate-none"
            style={{ width: `${70 - (idx % 3) * 14}%` }}
          />
        </span>
      ))}
    </div>
  );
}

/**
 * Categories as a tree with one open path. Selecting a category filters the
 * products and opens it: the same API response brings its children.
 */
export default function CategoryFilter({
  categories,
  selectedPath,
  isLoadingChildren,
  isLoading,
  onSelect,
}: CategoryFilterProps) {
  // The sidebar and the mobile sheet both render this tree.
  const treeId = useId();
  const [showAll, setShowAll] = useState(false);
  const selectedId = selectedPath.at(-1)?.id;

  // Branches the user closed; they open again when the selection changes.
  const [closed, setClosed] = useState<{ selectedId?: number; ids: number[] }>({
    ids: [],
  });
  const closedIds = closed.selectedId === selectedId ? closed.ids : [];
  const toggleClosed = (id: number) =>
    setClosed({
      selectedId,
      ids: closedIds.includes(id)
        ? closedIds.filter((entry) => entry !== id)
        : [...closedIds, id],
    });

  const visibleCategories = showAll
    ? categories
    : categories.filter(
        (node, idx) => idx < COLLAPSED_COUNT || node.id === selectedPath[0]?.id
      );

  const renderNode = (
    node: ExploreStoreFilterCategoryNode,
    parent?: ExploreStoreFilterCategoryNode
  ) => {
    const isSelected = node.id === selectedId;
    const isInPath = selectedPath.some((entry) => entry.id === node.id);
    const children = isInPath ? (node.children ?? []) : [];
    const isLastLevel = node.level >= LAST_CATEGORY_LEVEL;
    const isLoadingBranch = isSelected && isLoadingChildren && !isLastLevel;
    const hasBranch = children.length > 0 || isLoadingBranch;
    const isOpen = hasBranch && !closedIds.includes(node.id);
    // Whether other categories have children is known only once selected.
    const mayHaveChildren = !isInPath && !isLastLevel;
    const branchId = `${treeId}-branch-${node.id}`;

    return (
      <li key={node.id} className="min-w-0">
        <div
          className={`flex min-h-9 min-w-0 items-stretch rounded-xl transition-colors ${
            isSelected
              ? "bg-[#E8F5EC] text-[#0D5E33]"
              : isInPath
                ? "text-[#0D5E33] hover:bg-[#F3F8F5]"
                : "text-[#14261B] hover:bg-[#F3F8F5]"
          }`}
        >
          <button
            type="button"
            aria-pressed={isSelected}
            // Selecting it again goes one level up.
            onClick={() =>
              isSelected
                ? onSelect(parent?.id, parent?.level)
                : onSelect(node.id, node.level)
            }
            className={`flex min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-xl py-1.5 pl-2 text-left text-[0.85rem] leading-tight ${FOCUS_CLASS} ${
              isInPath ? "font-black" : "font-bold"
            }`}
          >
            <span className="min-w-0 flex-1 break-words">{node.name}</span>
            <span
              className={`shrink-0 rounded-full px-2 py-0.5 text-[0.7rem] font-extrabold ${
                isSelected
                  ? "bg-[#007A37] text-white"
                  : "bg-[#F1F4F2] text-[#4A5E52]"
              }`}
            >
              {node.product_count.toLocaleString("en-IN")}
            </span>
            {mayHaveChildren ? (
              <span className="grid w-7 shrink-0 place-items-center text-[#4A5E52]">
                <Chevron open={false} />
              </span>
            ) : null}
          </button>
          {hasBranch ? (
            <button
              type="button"
              onClick={() => toggleClosed(node.id)}
              aria-expanded={isOpen}
              aria-controls={branchId}
              aria-label={`Subcategories of ${node.name}`}
              className={`ml-2 grid w-7 shrink-0 cursor-pointer place-items-center rounded-lg text-[#007A37] hover:bg-[#D5ECDD] ${FOCUS_CLASS}`}
            >
              <Chevron open={isOpen} />
            </button>
          ) : mayHaveChildren ? null : (
            <span className="w-2 shrink-0" aria-hidden="true" />
          )}
        </div>

        {hasBranch ? (
          <div
            id={branchId}
            inert={!isOpen}
            className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none ${
              isOpen
                ? "grid-rows-[1fr] opacity-100 starting:grid-rows-[0fr] starting:opacity-0"
                : "grid-rows-[0fr] opacity-0"
            }`}
          >
            <div className="min-h-0 overflow-hidden">
              <div className="ml-3 border-l-2 border-[#CFE6D7] py-0.5 pl-1.5">
                {children.length > 0 ? (
                  <ul className="grid min-w-0 gap-0.5">
                    {children.map((child) => renderNode(child, node))}
                  </ul>
                ) : (
                  <SkeletonRows count={3} />
                )}
              </div>
            </div>
          </div>
        ) : null}
      </li>
    );
  };

  if (categories.length === 0) {
    return isLoading ? <SkeletonRows count={COLLAPSED_COUNT} /> : null;
  }

  return (
    <>
      <ul className="grid min-w-0 gap-0.5">
        {visibleCategories.map((node) => renderNode(node))}
      </ul>
      {categories.length > COLLAPSED_COUNT ? (
        <button
          type="button"
          aria-expanded={showAll}
          onClick={() => setShowAll((prev) => !prev)}
          className={`mt-1.5 cursor-pointer rounded-lg px-2 py-1.5 text-[0.86rem] font-extrabold text-[#007A37] transition hover:bg-[#E8F5EC] ${FOCUS_CLASS}`}
        >
          {showAll ? "Show less" : `Show all (${categories.length})`}
        </button>
      ) : null}
    </>
  );
}
