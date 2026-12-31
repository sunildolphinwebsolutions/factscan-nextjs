import type { ExploreStoreFilterCategoryNode } from "@/types/exploreStore";

/** The API has categories down to level 4, so these never have children. */
export const LAST_CATEGORY_LEVEL = 4;

/** The categories from level 1 down to `id`; empty when it is not in the tree. */
export function findCategoryPath(
  nodes: ExploreStoreFilterCategoryNode[],
  id: number | undefined
): ExploreStoreFilterCategoryNode[] {
  if (id === undefined) return [];
  for (const node of nodes) {
    if (node.id === id) return [node];
    const childPath = findCategoryPath(node.children ?? [], id);
    if (childPath.length > 0) return [node, ...childPath];
  }
  return [];
}

/**
 * The API leaves out categories without matches, which can include the
 * selected one. Puts the missing part of its path back, with 0 products.
 */
export function withCategoryPath(
  nodes: ExploreStoreFilterCategoryNode[],
  [first, ...rest]: ExploreStoreFilterCategoryNode[]
): ExploreStoreFilterCategoryNode[] {
  if (!first) return nodes;
  if (!nodes.some((node) => node.id === first.id)) {
    return [
      { ...first, product_count: 0, children: withCategoryPath([], rest) },
      ...nodes,
    ];
  }
  if (rest.length === 0) return nodes;
  return nodes.map((node) =>
    node.id === first.id
      ? { ...node, children: withCategoryPath(node.children ?? [], rest) }
      : node
  );
}
