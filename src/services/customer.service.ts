import { API_ENDPOINTS, apiGet } from "@/lib/api";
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
