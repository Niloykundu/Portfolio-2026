import { revalidatePath, revalidateTag } from "next/cache";

export const PORTFOLIO_CACHE_TAG = "portfolio";

export function revalidatePortfolioCache() {
  revalidateTag(PORTFOLIO_CACHE_TAG, "max");
  revalidatePath("/");
}
