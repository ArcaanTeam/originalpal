import { readCatalogImage } from "@/lib/infrastructure/storage/catalogMedia";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ name: string }> },
) {
  const { name } = await params;
  const stream = await readCatalogImage(name)?.catch(() => null);
  if (!stream) return new Response(null, { status: 404 });

  return new Response(stream, {
    headers: {
      "Content-Type": `image/${name.split(".").at(-1)}`,
      "Content-Security-Policy": "default-src 'none'; sandbox",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
