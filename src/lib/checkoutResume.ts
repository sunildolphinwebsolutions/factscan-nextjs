/**
 * Query parameter of the plans page: the plan whose checkout was interrupted
 * by login. It travels inside the login's return path, so it survives
 * onboarding and disappears if the login is abandoned.
 */
export const CHECKOUT_PARAM = "checkout";

/** The plans page (`pathname`), continuing with this plan's checkout. */
export function buildCheckoutResumePath(pathname: string, planId: number): string {
  return `${pathname}?${new URLSearchParams({ [CHECKOUT_PARAM]: String(planId) })}`;
}
