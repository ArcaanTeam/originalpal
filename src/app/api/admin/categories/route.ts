import { getSessionFromRequest } from "@/lib/infrastructure/auth/session";
import {
  createCategory,
  listCategories,
  listCategoryAssignments,
  setCategoryAssignment,
} from "@/lib/infrastructure/container";
import { adminCategoriesHandler } from "@/lib/presentation/http/category/controller";

const deps = {
  createCategory,
  listCategories,
  listCategoryAssignments,
  setCategoryAssignment,
};

async function handler(request: Request) {
  return adminCategoriesHandler(
    deps,
    await getSessionFromRequest(request),
    request,
  );
}

export { handler as GET, handler as POST, handler as PUT };
