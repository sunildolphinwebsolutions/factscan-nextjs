export const ROUTES = {
  home: "/",
  subscription: "/subscription",
  plans: "/plans",
  login: "/login",
  onboarding: "/onboarding",
  /** "Edit Personalisation Details"; logged-in customers only. */
  personalisation: "/profile/personalisation",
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
  | typeof ROUTES.store.root
  | typeof ROUTES.store.basket
  | ReturnType<typeof ROUTES.store.product>;

