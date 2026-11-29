import { invalidInput } from "@/lib/domain/errors";

export const MAX_CATEGORY_DEPTH = 8;

export interface Category {
  id: string;
  parentId: string | null;
  path: string;
  name: string;
  slug: string;
}

export function createCategory(
  id: string,
  input: { name: string; slug: string },
  parent: Pick<Category, "id" | "path"> | null,
): Category {
  const name = input.name.trim();
  const slug = input.slug.trim().toLowerCase();
  if (!name || name.length > 120) throw invalidInput("invalid category name");
  if (slug.length > 160 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw invalidInput("invalid category slug");
  }
  const path = parent ? `${parent.path}/${id}` : id;
  if (path.split("/").length > MAX_CATEGORY_DEPTH)
    throw invalidInput("category depth exceeds eight levels");
  return { id, name, slug, parentId: parent?.id ?? null, path };
}
