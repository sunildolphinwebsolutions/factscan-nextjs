import { StoreProduct } from "../types";

export type HealthProfileType =
  | "general"
  | "kid"
  | "diabetes"
  | "bp"
  | "weight";

export interface FamilyMember {
  id: string;
  name: string;
  avatar: string;
  subtitle: string;
  profile: HealthProfileType;
}

export interface BasketItem {
  product: StoreProduct;
  quantity: number;
}

