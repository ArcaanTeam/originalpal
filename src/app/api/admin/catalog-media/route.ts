import { sessionHasAnyPermission } from "@/lib/application/auth/authorization";
import { Permission } from "@/lib/domain/auth/permission";
import { bannerVideoLimit } from "@/lib/domain/product/bannerVideo";
import { getSessionFromRequest } from "@/lib/infrastructure/auth/session";
import {
  catalogImageLimit,
  listCatalogImages,
  saveCatalogImage,
  saveBannerVideo,
} from "@/lib/infrastructure/storage/catalogMedia";
import { getApiRoutePermissions } from "@/lib/presentation/auth/route-permissions";

async function canManageCatalog(request: Request, bannerVideo = false) {
  const session = await getSessionFromRequest(request);
  return (
    !!session &&
    sessionHasAnyPermission(
      session,
      bannerVideo
        ? [Permission.ContentManage]
        : (getApiRoutePermissions("/api/admin/catalog-media") ?? []),
    )
  );
}

export async function GET(request: Request) {
  if (!(await canManageCatalog(request)))
    return new Response(null, { status: 403 });
  return Response.json(await listCatalogImages());
}

export async function POST(request: Request) {
  const videoUpload =
    new URL(request.url).searchParams.get("type") === "banner-video";
  if (!(await canManageCatalog(request, videoUpload)))
    return new Response(null, { status: 403 });
  const limit = videoUpload ? bannerVideoLimit : catalogImageLimit;
  const length = Number(request.headers.get("content-length"));
  if (length > limit + 256 * 1024) return new Response(null, { status: 413 });
  const form = await request.formData().catch(() => null);
  const image = form?.get("image");
  if (!(image instanceof File) || !image.size)
    return new Response(null, { status: 400 });
  if (image.size > limit) return new Response(null, { status: 413 });
  try {
    return Response.json(
      await (videoUpload ? saveBannerVideo(image) : saveCatalogImage(image)),
      { status: 201 },
    );
  } catch {
    return new Response(null, { status: 422 });
  }
}
