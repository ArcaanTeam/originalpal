import { connection } from "next/server";
import { listCategories } from "@/lib/infrastructure/container";
import StoreCatalogPage, { type StoreSearchParams } from "./StoreCatalogPage";

export default async function StoreDealsPage({
  searchParams,
}: {
  searchParams: StoreSearchParams;
}) {
  await connection();
  const categories = await listCategories();
  return StoreCatalogPage({
    searchParams,
    pathname: "/store/deals",
    dealCategories: categories,
  });
}
