import { getSessionFromRequest } from "@/lib/infrastructure/auth/session";
import {
  createProduct,
  listProducts,
} from "@/lib/infrastructure/container";
import {
  createProductHandler,
  listAdminProductsHandler,
} from "@/lib/presentation/http/product/controller";

const deps = { listProducts, createProduct };

export async function GET(request: Request) {
  const session = await getSessionFromRequest(request);
  return listAdminProductsHandler(deps, session);
}

export async function POST(request: Request) {
  const session = await getSessionFromRequest(request);
  return createProductHandler(deps, session, request);
}
