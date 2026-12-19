import {
  readBannerVideo,
  readCatalogImage,
} from "@/lib/infrastructure/storage/catalogMedia";
import { serveMp4 } from "@/lib/presentation/http/serveMp4";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ name: string }> },
) {
  const { name } = await params;
  if (name.endsWith(".mp4")) {
    const bytes = await readBannerVideo(name)?.catch(() => null);
    return bytes
      ? serveMp4(request, bytes)
      : new Response(null, { status: 404 });
  }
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
