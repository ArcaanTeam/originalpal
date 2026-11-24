import { listProducts } from "@/lib/infrastructure/container";
import { listStoreProductsHandler } from "@/lib/presentation/http/product/controller";

const deps = { listProducts };

export async function GET() {
  return listStoreProductsHandler(deps);
}
