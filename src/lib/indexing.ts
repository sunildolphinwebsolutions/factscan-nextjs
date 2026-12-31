/**
 * True on staging (`DISABLE_INDEXING=true`): keeps the site out of search
 * engines and AI crawlers. Read at build time, so rebuild after changing it.
 * No imports here, because `next.config.ts` loads this file too.
 */
export const IS_INDEXING_DISABLED = process.env.DISABLE_INDEXING === "true";
