import type { ProductSpecification } from "@/lib/application/port/product-specification";

export function compareSpecificationRows(
  specifications: readonly (readonly ProductSpecification[])[],
) {
  const columns = specifications.map(
    (items) => new Map(items.map(({ key, value }) => [key, value])),
  );
  const labels = new Map<string, string>();
  for (const items of specifications) {
    for (const { key, label } of items) {
      if (!labels.has(key)) labels.set(key, label);
    }
  }
  return [...labels].map(([key, label]) => ({
    key,
    label,
    values: columns.map((column) => column.get(key) ?? "—"),
  }));
}
