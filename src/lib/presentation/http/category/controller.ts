import { z } from "zod";
import { assertSessionPermission } from "@/lib/application/auth/authorization";
import {
  notFound,
  unauthorized,
  validationError,
} from "@/lib/application/errors";
import type { VerifiedAccessToken } from "@/lib/application/port/auth";
import { Permission } from "@/lib/domain/auth/permission";
import type { Category } from "@/lib/domain/entity/category";
import {
  collectionPayload,
  privateCollectionHeaders,
} from "@/lib/presentation/http/collection";
import { writeError } from "@/lib/presentation/http/errors";

const createSchema = z.object({
  name: z.string().trim().min(1).max(120),
  slug: z
    .string()
    .trim()
    .min(1)
    .max(160)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/i),
  parentId: z.uuid().nullable().optional(),
});

const assignmentSchema = z.object({
  categoryId: z.uuid(),
  productId: z.uuid(),
  assigned: z.boolean(),
});

async function parseBody<T>(request: Request, schema: z.ZodType<T>) {
  const result = schema.safeParse(await request.json().catch(() => null));
  if (!result.success)
    throw validationError(
      "invalid category input",
      result.error.issues.map((issue) => ({
        field: issue.path.join(".") || "body",
        code: issue.code,
        message: issue.message,
      })),
    );
  return result.data;
}

type CategoryDeps = {
  listCategories: () => Promise<Category[]>;
  listCategoryAssignments: () => Promise<
    { categoryId: string; productId: string }[]
  >;
  createCategory: (input: z.infer<typeof createSchema>) => Promise<Category>;
  setCategoryAssignment: (
    input: z.infer<typeof assignmentSchema>,
  ) => Promise<void>;
};

export async function adminCategoriesHandler(
  deps: CategoryDeps,
  session: VerifiedAccessToken | null,
  request: Request,
) {
  try {
    if (!session) throw unauthorized("login required");
    assertSessionPermission(session, [Permission.ProductsManage]);

    if (request.method === "POST") {
      return Response.json(
        await deps.createCategory(await parseBody(request, createSchema)),
        { status: 201 },
      );
    }
    if (request.method === "PUT") {
      await deps.setCategoryAssignment(
        await parseBody(request, assignmentSchema),
      );
      return new Response(null, { status: 204 });
    }
    const [categories, assignments] = await Promise.all([
      deps.listCategories(),
      deps.listCategoryAssignments(),
    ]);
    return Response.json(
      {
        ...collectionPayload(
          new URL(request.url).searchParams,
          "categories",
          categories,
          {
            id: (category) => category.id,
            search: ["name", "slug"],
            sorts: ["name", "slug"],
          },
        ),
        assignments,
      },
      { headers: privateCollectionHeaders },
    );
  } catch (error) {
    return writeError(error);
  }
}

const editSchema = createSchema.extend({ parentId: z.uuid().nullable() });

export async function editCategoryHandler(
  update: (
    input: z.infer<typeof editSchema> & { id: string },
  ) => Promise<Category>,
  session: VerifiedAccessToken | null,
  id: string,
  request: Request,
) {
  try {
    if (!session) throw unauthorized("login required");
    assertSessionPermission(session, [Permission.ProductsManage]);
    if (!z.uuid().safeParse(id).success)
      throw notFound("category_not_found", "category not found");
    const fields = await parseBody(request, editSchema);
    return Response.json(await update({ ...fields, id }), {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    return writeError(error);
  }
}

export async function deleteCategoryHandler(
  remove: (id: string) => Promise<void>,
  session: VerifiedAccessToken | null,
  id: string,
) {
  try {
    if (!session) throw unauthorized("login required");
    assertSessionPermission(session, [Permission.ProductsManage]);
    if (!z.uuid().safeParse(id).success)
      throw notFound("category_not_found", "category not found");
    await remove(id);
    return new Response(null, { status: 204 });
  } catch (error) {
    return writeError(error);
  }
}
