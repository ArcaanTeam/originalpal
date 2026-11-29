import { getSessionFromRequest } from "@/lib/infrastructure/auth/session";
import { getAdminProduct, updateProduct } from "@/lib/infrastructure/container";
import {
  getAdminProductHandler,
  updateProductHandler,
} from "@/lib/presentation/http/product/controller";

type Context = { params: Promise<{ id: string }> };

export async function GET(request: Request, { params }: Context) {
  const [{ id }, session] = await Promise.all([
    params,
    getSessionFromRequest(request),
  ]);
  return getAdminProductHandler({ getAdminProduct }, session, id);
}

export async function PUT(request: Request, { params }: Context) {
  const [{ id }, session] = await Promise.all([
    params,
    getSessionFromRequest(request),
  ]);
  return updateProductHandler({ updateProduct }, session, id, request);
}
