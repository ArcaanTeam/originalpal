import { connection } from "next/server";
import {
  getStoreCategory,
  listProducts,
  listStoreCatalogPage,
} from "@/lib/infrastructure/container";
import { listStoreProductsHandler } from "@/lib/presentation/http/product/controller";

const deps = {
  listProducts,
  listPage: listStoreCatalogPage,
  getCategory: getStoreCategory,
};

export async function GET(request: Request) {
  await connection();
  return listStoreProductsHandler(deps, request);
}
