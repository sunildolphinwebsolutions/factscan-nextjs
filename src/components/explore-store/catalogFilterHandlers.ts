import type {
  AllergenKey,
  DietFilter,
  HealthGrade,
  NutritionKey,
  ProductFilterState,
  StoreCategory,
  StoreSortOption,
} from "./types";

type UpdateFilters = (
  updater: (prev: ProductFilterState) => ProductFilterState,
) => void;

function toggle<T>(list: T[] | undefined, item: T): T[] {
  const current = list ?? [];
  return current.includes(item)
    ? current.filter((entry) => entry !== item)
    : [...current, item];
}

/**
 * The filter callbacks of `ProductCatalogSection`, shared by the store page
 * (filters in the zustand store) and the brand page (filters in local state).
 */
export function createCatalogFilterHandlers(update: UpdateFilters) {
  return {
    onChangeQuery: (query: string) => update((prev) => ({ ...prev, query })),
    onChangeCategory: (category: StoreCategory) =>
      update((prev) => ({ ...prev, category })),
    onToggleGrade: (grade: HealthGrade) =>
      update((prev) => ({ ...prev, grades: toggle(prev.grades, grade) })),
    onChangeDiet: (diet: DietFilter) => update((prev) => ({ ...prev, diet })),
    onChangeScoreRange: (scoreMin: number, scoreMax: number) =>
      update((prev) => ({ ...prev, scoreMin, scoreMax })),
    onToggleNutrition: (key: NutritionKey) =>
      update((prev) => ({ ...prev, nutrition: toggle(prev.nutrition, key) })),
    onToggleAllergen: (key: AllergenKey) =>
      update((prev) => ({ ...prev, allergens: toggle(prev.allergens, key) })),
    onChangeSort: (sortBy: StoreSortOption) =>
      update((prev) => ({ ...prev, sortBy })),
    onClearSearch: () => update((prev) => ({ ...prev, query: "" })),
    onClearTag: () => update((prev) => ({ ...prev, tag: "all" })),
  };
}
