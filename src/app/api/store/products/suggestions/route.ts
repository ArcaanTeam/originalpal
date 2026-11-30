import {
  getStoreCategory,
  listStoreCatalogPage,
} from "@/lib/infrastructure/container";
import { searchSuggestionsHandler } from "@/lib/presentation/http/product/searchSuggestions";

export async function GET(request: Request) {
  return searchSuggestionsHandler(request, async (query, categorySlug) => {
    const category = categorySlug
      ? await getStoreCategory(categorySlug)
      : undefined;
    const { items } = await listStoreCatalogPage({
      term: query,
      categoryPath: category?.path,
      stockOnly: false,
      sort: "default",
      page: 1,
      pageSize: 6,
    });
    return items.map(({ product }) => product);
  });
}
