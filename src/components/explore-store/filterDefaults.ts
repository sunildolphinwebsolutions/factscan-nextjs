import type { ProductFilterState } from "./types";

/** No filters. Kept out of the client-only store so server pages can use it. */
export const INITIAL_FILTER_STATE: ProductFilterState = {
  query: "",
  tag: "all",
  category: "All",
  grades: [],
  diet: "",
  scoreMin: null,
  scoreMax: null,
  nutrition: [],
  allergens: [],
  swadeshiOnly: false,
  noWarningsOnly: false,
  noPalmOilOnly: false,
  milletOnly: false,
  priceFilter: "any",
  sortBy: "asc_grade",
};
