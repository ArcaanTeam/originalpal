import { getSessionFromRequest } from "@/lib/infrastructure/auth/session";
import {
  createProduct,
  listProducts,
  readAdminProductCollection,
} from "@/lib/infrastructure/container";
import {
  createProductHandler,
  listAdminProductsHandler,
} from "@/lib/presentation/http/product/controller";

const deps = {
  listProducts,
  createProduct,
  readCollection: readAdminProductCollection,
};

export async function GET(request: Request) {
  const session = await getSessionFromRequest(request);
  return listAdminProductsHandler(deps, session, request);
}

export async function POST(request: Request) {
  const session = await getSessionFromRequest(request);
  return createProductHandler(deps, session, request);
}
