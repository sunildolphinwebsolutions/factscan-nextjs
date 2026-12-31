import { API_ENDPOINTS, apiDelete, apiGet, apiPost } from "@/lib/api";
import type {
  CustomerProfile,
  CustomerProfileResponse,
} from "@/types/customer";

function isCustomerProfileResponse(
  data: unknown
): data is CustomerProfileResponse {
  if (!data || typeof data !== "object") return false;
  const { customer } = data as Partial<CustomerProfileResponse>;
  return (
    typeof customer?.id === "number" && typeof customer.mobile === "string"
  );
}

/** The logged-in customer's profile (`/api/proxy` adds the Bearer token). */
export async function getCustomerProfile(
  signal?: AbortSignal
): Promise<CustomerProfile> {
  const { customer } = await apiGet<CustomerProfileResponse>(
    API_ENDPOINTS.customer.profile,
    {
      signal,
      fallbackMessage: "We couldn't load your profile. Please try again.",
      validate: isCustomerProfileResponse,
    }
  );
  return customer;
}

export interface CustomerListItem {
  id: number;
  name: string;
  is_favourite: boolean;
  total_items_text: string;
  total_items_count: number;
}

export interface CustomerListsData {
  list_count: number;
  hide_create_button: boolean;
  lists: CustomerListItem[];
}

function isCustomerListsData(data: unknown): data is CustomerListsData {
  if (!data || typeof data !== "object") return false;
  const { lists } = data as Partial<CustomerListsData>;
  return Array.isArray(lists);
}

/** The logged-in customer's saved lists (`/api/proxy` adds the Bearer token). */
export async function getCustomerLists(
  signal?: AbortSignal
): Promise<CustomerListsData> {
  return apiGet<CustomerListsData>(API_ENDPOINTS.customer.lists, {
    signal,
    fallbackMessage: "We couldn't load your lists. Please try again.",
    validate: isCustomerListsData,
  });
}

export interface CreatedCustomerList {
  id: number;
  customer_id: number;
  name: string;
}

function isCreatedCustomerList(data: unknown): data is CreatedCustomerList {
  if (!data || typeof data !== "object") return false;
  const { id, name } = data as Partial<CreatedCustomerList>;
  return typeof id === "number" && typeof name === "string";
}

/** Create a new customer list (`/api/proxy` adds the Bearer token). */
export async function createCustomerList(
  name: string,
  signal?: AbortSignal
): Promise<CreatedCustomerList> {
  return apiPost<CreatedCustomerList>(
    API_ENDPOINTS.customer.createList,
    { name },
    {
      signal,
      fallbackMessage: "We couldn't create the list. Please try again.",
      validate: isCreatedCustomerList,
    }
  );
}

export interface CustomerListProduct {
  id: number;
  name: string;
  weight: string | null;
  front_img: string | null;
  quality: string;
  score_in: string | number;
  grade_in: string;
  diet: string | null;
  brand: string;
  is_swadeshi: boolean;
  status: string;
}

export interface CustomerListProductItem {
  id: number;
  customer_list_id: number;
  product: CustomerListProduct;
}

export interface CustomerListPagination {
  current_page: number;
  per_page: number;
  total: number;
  last_page: number;
  has_next_page: boolean;
  has_prev_page: boolean;
}

export interface CustomerListItemsData {
  list_id: number;
  name: string;
  is_favourite: boolean;
  total_items_text: string;
  total_items_count: number;
  list_items: CustomerListProductItem[];
  pagination: CustomerListPagination;
}

function isCustomerListItemsData(data: unknown): data is CustomerListItemsData {
  if (!data || typeof data !== "object") return false;
  const { list_id, list_items, pagination } =
    data as Partial<CustomerListItemsData>;
  return (
    typeof list_id === "number" &&
    Array.isArray(list_items) &&
    Boolean(pagination) &&
    typeof pagination?.current_page === "number"
  );
}

/** Products of one customer list, with paging (`/api/proxy` adds the Bearer token). */
export async function getCustomerListItems(
  listId: number | string,
  params?: { page?: number; per_page?: number },
  signal?: AbortSignal
): Promise<CustomerListItemsData> {
  const search = new URLSearchParams();
  if (params?.page !== undefined) search.set("page", String(params.page));
  if (params?.per_page !== undefined) {
    search.set("per_page", String(params.per_page));
  }
  const query = search.toString();
  const path = `${API_ENDPOINTS.customer.listItems(listId)}${query ? `?${query}` : ""}`;

  return apiGet<CustomerListItemsData>(path, {
    signal,
    fallbackMessage: "We couldn't load the products in this list.",
    validate: isCustomerListItemsData,
  });
}

export interface CustomerListRecommendationEntry {
  original_item: CustomerListProduct;
  recommended_item: CustomerListProduct[];
}

export interface CustomerListRecommendationsData {
  list_id: number;
  name: string;
  products: CustomerListRecommendationEntry[];
  pagination: CustomerListPagination;
}

function isCustomerListRecommendationsData(
  data: unknown
): data is CustomerListRecommendationsData {
  if (!data || typeof data !== "object") return false;
  const { list_id, products, pagination } =
    data as Partial<CustomerListRecommendationsData>;
  return (
    typeof list_id === "number" &&
    Array.isArray(products) &&
    Boolean(pagination) &&
    typeof pagination?.current_page === "number"
  );
}

export interface AddedCustomerListItem {
  id: number;
  customer_list_id: number;
  product_id: number;
}

export interface AddCustomerListItemsPayload {
  list_id: number[];
  product_id: number[];
}

function isAddedCustomerListItems(
  data: unknown
): data is AddedCustomerListItem[] {
  if (!Array.isArray(data)) return false;
  return data.every(
    (item) =>
      Boolean(item) &&
      typeof item === "object" &&
      typeof (item as Partial<AddedCustomerListItem>).id === "number" &&
      typeof (item as Partial<AddedCustomerListItem>).customer_list_id ===
        "number" &&
      typeof (item as Partial<AddedCustomerListItem>).product_id === "number"
  );
}

/** Add one or more products to one or more customer lists (`/api/proxy` adds the Bearer token). */
export async function addCustomerListItems(
  payload: AddCustomerListItemsPayload,
  signal?: AbortSignal
): Promise<AddedCustomerListItem[]> {
  return apiPost<AddedCustomerListItem[]>(
    API_ENDPOINTS.customer.addListItems,
    payload,
    {
      signal,
      fallbackMessage: "We couldn't add the product to the list. Please try again.",
      validate: isAddedCustomerListItems,
    }
  );
}

export interface RemoveCustomerListItemsPayload {
  list_item_ids: number[];
}

/** Remove one or more items from customer lists by list item id (`/api/proxy` adds the Bearer token). */
export async function removeCustomerListItems(
  payload: RemoveCustomerListItemsPayload,
  signal?: AbortSignal
): Promise<null> {
  const search = new URLSearchParams();
  for (const id of payload.list_item_ids) {
    search.append("list_item_ids[]", String(id));
  }
  const query = search.toString();
  const path = `${API_ENDPOINTS.customer.removeListItems}${query ? `?${query}` : ""}`;

  return apiDelete<null>(path, {
    signal,
    fallbackMessage:
      "We couldn't remove the item from the list. Please try again.",
  });
}

/** Delete a customer list and everything in it (`/api/proxy` adds the Bearer token). The default favourite list cannot be deleted. */
export async function removeCustomerList(
  listId: number | string,
  signal?: AbortSignal
): Promise<null> {
  return apiDelete<null>(API_ENDPOINTS.customer.removeList(listId), {
    signal,
    fallbackMessage: "We couldn't delete the list. Please try again.",
  });
}

/** Better options for C / D / E graded products of one customer list, with paging. */
export async function getCustomerListRecommendations(
  listId: number | string,
  params?: { page?: number; per_page?: number },
  signal?: AbortSignal
): Promise<CustomerListRecommendationsData> {
  const search = new URLSearchParams();
  if (params?.page !== undefined) search.set("page", String(params.page));
  if (params?.per_page !== undefined) {
    search.set("per_page", String(params.per_page));
  }
  const query = search.toString();
  const path = `${API_ENDPOINTS.customer.listRecommendations(listId)}${query ? `?${query}` : ""}`;

  return apiGet<CustomerListRecommendationsData>(path, {
    signal,
    fallbackMessage: "We couldn't load recommendations for this list.",
    validate: isCustomerListRecommendationsData,
  });
}
