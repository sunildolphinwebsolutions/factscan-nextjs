interface BrandRef {
  id: number;
  name: string;
}

/** "Johnson & Johnson", 1 -> "johnson-johnson-1". The id is what counts. */
export function buildBrandSlug({ id, name }: BrandRef): string {
  const words = name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f'’]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return words ? `${words}-${id}` : String(id);
}

/** The brand id at the end of a slug, or `null` when there is none. */
export function parseBrandSlug(slug: string): number | null {
  const id = /^(?:.*-)?([1-9]\d{0,14})$/.exec(slug)?.[1];
  return id ? Number(id) : null;
}

export const ROUTES = {
  home: "/",
  subscription: "/subscription",
  plans: "/plans",
  login: "/login",
  onboarding: "/onboarding",
  /** "Edit Personalisation Details"; logged-in customers only. */
  personalisation: "/profile/personalisation",
  /** "My subscription": plan and payment history; logged-in customers only. */
  mySubscription: "/profile/subscription",
  brand: (brand: BrandRef, page = 1) =>
    `/brand/${buildBrandSlug(brand)}${page > 1 ? `/page/${page}` : ""}`,
  favorites: "/profile/favorites",
  store: {
    root: "/store",
    basket: "/store/basket",
    product: (id: string) => `/store/${encodeURIComponent(id)}`,
  },
} as const;

export type AppRoute =
  | typeof ROUTES.home
  | typeof ROUTES.subscription
  | typeof ROUTES.plans
  | typeof ROUTES.login
  | typeof ROUTES.onboarding
  | typeof ROUTES.personalisation
  | typeof ROUTES.mySubscription
  | ReturnType<typeof ROUTES.brand>
  | typeof ROUTES.favorites
  | typeof ROUTES.store.root
  | typeof ROUTES.store.basket
  | ReturnType<typeof ROUTES.store.product>;

