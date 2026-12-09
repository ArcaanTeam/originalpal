import { z } from "zod";
import { sessionHasAnyPermission } from "@/lib/application/auth/authorization";
import { Permission } from "@/lib/domain/auth/permission";
import { validateReturnEvidence } from "@/lib/domain/order/returnEvidence";
import { getSessionFromRequest } from "@/lib/infrastructure/auth/session";
import { getAdminProduct } from "@/lib/infrastructure/container";
import {
  removeProductVideo,
  saveProductVideo,
} from "@/lib/infrastructure/persistence/product/productVideoRepository";

type Context = { params: Promise<{ id: string }> };
const limit = 8_000_000;

async function hasAccess(request: Request) {
  const session = await getSessionFromRequest(request);
  return (
    !!session && sessionHasAnyPermission(session, [Permission.ProductsManage])
  );
}

export async function POST(request: Request, { params }: Context) {
  if (!(await hasAccess(request))) return new Response(null, { status: 403 });
  const { id } = await params;
  if (!z.uuid().safeParse(id).success)
    return new Response(null, { status: 404 });
  try {
    await getAdminProduct(id);
  } catch {
    return new Response(null, { status: 404 });
  }
  if (Number(request.headers.get("content-length")) > limit + 256 * 1024)
    return new Response(null, { status: 413 });
  const fields = await request.formData().catch(() => null);
  const video = fields?.get("video");
  if (!(video instanceof File)) return new Response(null, { status: 400 });
  if (video.size > limit) return new Response(null, { status: 413 });
  const bytes = Buffer.from(await video.arrayBuffer());
  if (!validateReturnEvidence("video/mp4", bytes))
    return new Response(null, { status: 422 });
  const fileName = video.name.slice(0, 200);
  await saveProductVideo(id, fileName, bytes);
  return Response.json({ fileName }, { status: 201 });
}

export async function DELETE(request: Request, { params }: Context) {
  if (!(await hasAccess(request))) return new Response(null, { status: 403 });
  const { id } = await params;
  if (!z.uuid().safeParse(id).success)
    return new Response(null, { status: 404 });
  await removeProductVideo(id);
  return new Response(null, { status: 204 });
}
