import { z } from "zod";
import { readPublishedProductVideo } from "@/lib/infrastructure/persistence/product/productVideoRepository";
import { serveMp4 } from "@/lib/presentation/http/serveMp4";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success)
    return new Response(null, { status: 404 });
  const bytes = await readPublishedProductVideo(id);
  if (!bytes) return new Response(null, { status: 404 });

  return serveMp4(request, bytes);
}
