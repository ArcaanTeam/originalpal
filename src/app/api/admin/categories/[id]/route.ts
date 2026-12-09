import { getSessionFromRequest } from "@/lib/infrastructure/auth/session";
import { deleteCategory, updateCategory } from "@/lib/infrastructure/container";
import {
  deleteCategoryHandler,
  editCategoryHandler,
} from "@/lib/presentation/http/category/controller";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const [{ id }, session] = await Promise.all([
    params,
    getSessionFromRequest(request),
  ]);
  return editCategoryHandler(updateCategory, session, id, request);
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const [{ id }, session] = await Promise.all([
    params,
    getSessionFromRequest(request),
  ]);
  return deleteCategoryHandler(deleteCategory, session, id);
}
