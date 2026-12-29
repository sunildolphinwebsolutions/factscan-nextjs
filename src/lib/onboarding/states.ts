/**
 * States and union territories for the "Select Your State" step (shown only
 * when the user does not share their location). The `label` is what the
 * backend stores (`state` on personalisation save).
 */
export interface IndianState {
  id: number;
  label: string;
}

export const INDIAN_STATES: readonly IndianState[] = [
  { id: 1, label: "Andhra Pradesh" },
  { id: 2, label: "Arunachal Pradesh" },
  { id: 3, label: "Assam" },
  { id: 4, label: "Bihar" },
  { id: 5, label: "Chhattisgarh" },
  { id: 6, label: "Goa" },
  { id: 7, label: "Gujarat" },
  { id: 8, label: "Haryana" },
  { id: 9, label: "Himachal Pradesh" },
  { id: 10, label: "Jharkhand" },
  { id: 11, label: "Karnataka" },
  { id: 12, label: "Kerala" },
  { id: 13, label: "Madhya Pradesh" },
  { id: 14, label: "Maharashtra" },
  { id: 15, label: "Manipur" },
  { id: 16, label: "Meghalaya" },
  { id: 17, label: "Mizoram" },
  { id: 18, label: "Nagaland" },
  { id: 19, label: "Odisha" },
  { id: 20, label: "Punjab" },
  { id: 21, label: "Rajasthan" },
  { id: 22, label: "Sikkim" },
  { id: 23, label: "Tamil Nadu" },
  { id: 24, label: "Telangana" },
  { id: 25, label: "Tripura" },
  { id: 26, label: "Uttar Pradesh" },
  { id: 27, label: "Uttarakhand" },
  { id: 28, label: "West Bengal" },
  { id: 29, label: "Andaman and Nicobar Islands" },
  { id: 30, label: "Chandigarh" },
  { id: 31, label: "Dadra and Nagar Haveli and Daman and Diu" },
  { id: 32, label: "Delhi" },
  { id: 33, label: "Jammu & Kashmir" },
  { id: 34, label: "Ladakh" },
  { id: 35, label: "Lakshadweep" },
  { id: 36, label: "Puducherry" },
];

export function isKnownStateLabel(value: unknown): value is string {
  return (
    typeof value === "string" &&
    INDIAN_STATES.some((state) => state.label === value)
  );
}
