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
