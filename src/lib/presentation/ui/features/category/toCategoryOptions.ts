import type { CategoryDto } from "@/lib/presentation/data/feature/category/useAdminCategories";
import type { CategoryOption } from "./CategoryForm";

export default function toCategoryOptions(
  categories: CategoryDto[],
  excludedPath?: string,
): CategoryOption[] {
  const names = new Map(categories.map(({ id, name }) => [id, name]));
  return categories
    .filter(
      ({ path }) =>
        !excludedPath ||
        (path !== excludedPath && !path.startsWith(`${excludedPath}/`)),
    )
    .map(({ id, path }) => ({
      id,
      label: path
        .split("/")
        .map((segment) => names.get(segment))
        .filter(Boolean)
        .join(" / "),
    }));
}
