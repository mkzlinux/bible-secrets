import type { ContentItem } from "./types";

/** Visitors can read this many items of every series before they must sign in. */
export const FREE_ITEMS_PER_SERIES = 5;

export function isFreeItem(item: Pick<ContentItem, "index">): boolean {
  return item.index < FREE_ITEMS_PER_SERIES;
}

export function canRead(item: Pick<ContentItem, "index">, signedIn: boolean): boolean {
  return signedIn || isFreeItem(item);
}
