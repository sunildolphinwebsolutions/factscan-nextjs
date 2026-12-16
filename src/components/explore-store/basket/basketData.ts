import { MOCK_STORE_PRODUCTS } from "../mockData";
import { BasketItem, FamilyMember } from "./basketTypes";

export const INITIAL_FAMILY_MEMBERS: FamilyMember[] = [
  {
    id: "me",
    name: "Me",
    avatar: "🙂",
    subtitle: "General wellness",
    profile: "general",
  },
  {
    id: "aarav",
    name: "Aarav (8)",
    avatar: "👦",
    subtitle: "Kid",
    profile: "kid",
  },
  {
    id: "papa",
    name: "Papa",
    avatar: "👨",
    subtitle: "Diabetes-conscious",
    profile: "diabetes",
  },
  {
    id: "mummy",
    name: "Mummy",
    avatar: "👩",
    subtitle: "BP-conscious",
    profile: "bp",
  },
];

function findProduct(id: string) {
  return (
    MOCK_STORE_PRODUCTS.find((p) => p.id === id) ?? MOCK_STORE_PRODUCTS[0]
  );
}

export const INITIAL_BASKET_ITEMS: BasketItem[] = [
  { product: findProduct("choco-cream-biscuit"), quantity: 2 },
  { product: findProduct("peri-peri-chips"), quantity: 1 },
  { product: findProduct("milk-choco-crispy"), quantity: 3 },
  { product: findProduct("rolled-oats-1kg"), quantity: 1 },
  { product: findProduct("masala-instant-noodles"), quantity: 1 },
  { product: findProduct("coconut-water-pure"), quantity: 2 },
];

