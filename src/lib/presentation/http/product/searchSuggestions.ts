import { writeError } from "@/lib/presentation/http/errors";

interface Suggestion {
  slug: string;
  name: string;
}

export async function searchSuggestionsHandler(
  request: Request,
  search: (query: string, category?: string) => Promise<Suggestion[]>,
) {
  const params = new URL(request.url).searchParams;
  const query = params.get("q")?.trim().slice(0, 120) ?? "";
  const category = params.get("category")?.trim().slice(0, 160);
  try {
    const matches =
      query.length >= 2 ? await search(query, category || undefined) : [];
    return Response.json(
      { items: matches.slice(0, 6).map(({ slug, name }) => ({ slug, name })) },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return writeError(error);
  }
}
