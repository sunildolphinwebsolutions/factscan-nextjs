export interface ShelfProduct {
  id: string;
  name: string;
  subtitle: string;
  weight?: string;
  banner?: string;
  price: number;
  bgColor: string;
  accentColor?: string;
  textColor?: string;
  width: number;
  height: number;
  depth: number;
  isHeroChoco?: boolean;
  isHeroRagi?: boolean;
}

export const STORY_STEPS = [
  {
    id: "step-1",
    badge: "Step 1 of 6",
    title: "Aisle 7. Biscuits.",
    body: "You need a pack for the kids' tiffin. Forty brands, all shouting at you from the shelf.",
    titleColor: "#0D5E33",
  },
  {
    id: "step-2",
    badge: "Step 2 of 6",
    title: 'Two packs. Both say "wholesome".',
    body: "Chocolate cream or ragi and oats. Which one is actually better?",
    titleColor: "#0D5E33",
  },
  {
    id: "step-3",
    badge: "Step 3 of 6",
    title: "Open FactsScan. Scan the barcode.",
    body: "No typing, no searching. Hold the barcode inside the frame.",
    titleColor: "#0D5E33",
  },
  {
    id: "step-4",
    badge: "Step 4 of 6",
    title: "ChocoCream: Grade E.",
    body: "12 out of 100. Front-of-pack warnings: high in sugar, saturated fat and calories.",
    titleColor: "#991B1B",
  },
  {
    id: "step-5",
    badge: "Step 5 of 6",
    title: "Ragi Oat Crunch: Grade B.",
    body: "68 out of 100. A good source of fibre with no added colours.",
    titleColor: "#0D5E33",
  },
  {
    id: "step-6",
    badge: "Step 6 of 6",
    title: "The better choice is clear.",
    body: "Got a Grade C, D or E? FactsScan suggests healthier alternatives.",
    titleColor: "#0D5E33",
  },
  {
    id: "done",
    badge: "Done",
    title: "Decided in ten seconds.",
    body: "That's FactsScan, in every aisle, for every pack.",
    titleColor: "#0D5E33",
    hasCta: true,
  },
] as const;

export const FILLER_PRODUCTS: Omit<ShelfProduct, "id">[] = [
  {
    name: "Digestive",
    subtitle: "Biscuits",
    price: 45,
    bgColor: "#C8955A",
    accentColor: "#DFB883",
    textColor: "#FFFFFF",
    width: 0.44,
    height: 0.34,
    depth: 0.22,
  },
  {
    name: "Elaichi Rusk",
    subtitle: "Biscuits",
    price: 45,
    bgColor: "#E5C16C",
    accentColor: "#F2DA96",
    textColor: "#3D2B14",
    width: 0.48,
    height: 0.32,
    depth: 0.22,
  },
  {
    name: "Coco Crunch",
    subtitle: "Cookies",
    price: 40,
    bgColor: "#8D5B3C",
    accentColor: "#BA8A65",
    textColor: "#FFFFFF",
    width: 0.4,
    height: 0.26,
    depth: 0.2,
  },
  {
    name: "Cream Duo",
    subtitle: "Biscuits",
    price: 15,
    bgColor: "#8B5CF6",
    accentColor: "#E0B973",
    textColor: "#FFFFFF",
    width: 0.34,
    height: 0.42,
    depth: 0.2,
  },
  {
    name: "Butter Bake",
    subtitle: "Biscuits",
    price: 45,
    bgColor: "#FACC15",
    accentColor: "#D9A84E",
    textColor: "#2E2212",
    width: 0.44,
    height: 0.32,
    depth: 0.2,
  },
  {
    name: "Nutri Marie",
    subtitle: "Biscuits",
    price: 10,
    bgColor: "#EF4444",
    accentColor: "#E6B97A",
    textColor: "#FFFFFF",
    width: 0.42,
    height: 0.34,
    depth: 0.2,
  },
  {
    name: "Glucose Plus",
    subtitle: "Biscuits",
    price: 10,
    bgColor: "#FB923C",
    accentColor: "#EBC082",
    textColor: "#FFFFFF",
    width: 0.44,
    height: 0.34,
    depth: 0.2,
  },
  {
    name: "Oat Thins",
    subtitle: "Biscuits",
    price: 30,
    bgColor: "#A3C962",
    accentColor: "#D9B979",
    textColor: "#1F3312",
    width: 0.34,
    height: 0.38,
    depth: 0.2,
  },
  {
    name: "Jeera Crisp",
    subtitle: "Biscuits",
    price: 15,
    bgColor: "#34A874",
    accentColor: "#DFB878",
    textColor: "#FFFFFF",
    width: 0.38,
    height: 0.3,
    depth: 0.2,
  },
  {
    name: "Milky Rounds",
    subtitle: "Biscuits",
    price: 25,
    bgColor: "#3B82F6",
    accentColor: "#E6BF7D",
    textColor: "#FFFFFF",
    width: 0.38,
    height: 0.4,
    depth: 0.2,
  },
  {
    name: "Choco Chips",
    subtitle: "Cookies",
    price: 30,
    bgColor: "#5C4033",
    accentColor: "#C59862",
    textColor: "#FFFFFF",
    width: 0.46,
    height: 0.24,
    depth: 0.2,
  },
  {
    name: "Masala Bites",
    subtitle: "Biscuits",
    price: 20,
    bgColor: "#EA5843",
    accentColor: "#E2B572",
    textColor: "#FFFFFF",
    width: 0.4,
    height: 0.36,
    depth: 0.2,
  },
];

export const HERO_CHOCO_PRODUCT: ShelfProduct = {
  id: "hero-choco",
  name: "ChocoCream",
  subtitle: "Delight",
  weight: "Chocolate cream sandwich 120 g",
  banner: "Wholesome goodness!",
  price: 40,
  bgColor: "#582C1D",
  accentColor: "#DC2626",
  textColor: "#FFFFFF",
  width: 0.86,
  height: 0.46,
  depth: 0.24,
  isHeroChoco: true,
};

export const HERO_RAGI_PRODUCT: ShelfProduct = {
  id: "hero-ragi",
  name: "Ragi Oat",
  subtitle: "Crunch",
  weight: "Ragi & oats biscuits 150 g",
  banner: "Wholesome goodness!",
  price: 30,
  bgColor: "#EFEAD4",
  accentColor: "#3A7D3B",
  textColor: "#14532D",
  width: 0.82,
  height: 0.44,
  depth: 0.24,
  isHeroRagi: true,
};

