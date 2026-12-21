export const ROUTES = {
  home: "/",
  store: {
    root: "/store",
    basket: "/store/basket",
    product: (id: string) => `/store/${encodeURIComponent(id)}`,
  },
} as const;

export type AppRoute =
  | typeof ROUTES.home
  | typeof ROUTES.store.root
  | typeof ROUTES.store.basket
  | ReturnType<typeof ROUTES.store.product>;

