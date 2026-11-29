export const compareLimit = 4;
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function parseSelection(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return [
    ...new Set(
      value.filter(
        (slug): slug is string =>
          typeof slug === "string" &&
          slug.length <= 160 &&
          slugPattern.test(slug),
      ),
    ),
  ].slice(0, compareLimit);
}

export function toggleSelection(current: string[], slug: string): string[] {
  if (current.includes(slug)) return current.filter((value) => value !== slug);
  if (current.length >= compareLimit) return current;
  return parseSelection([...current, slug]);
}

export function compareHref(selection: string[]): string {
  const params = new URLSearchParams();
  for (const slug of selection) params.append("product", slug);
  return selection.length ? `/store/compare?${params}` : "/store/compare";
}
