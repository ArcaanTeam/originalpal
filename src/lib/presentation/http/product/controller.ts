import type { ZodType } from "zod";
import { assertSessionPermission } from "@/lib/application/auth/authorization";
import {
  notFound,
  unauthorized,
  validationError,
} from "@/lib/application/errors";
import type { VerifiedAccessToken } from "@/lib/application/port/auth";
import type { CreateProductCommand } from "@/lib/application/usecase/product/createProduct";
import type { UpdateProductCommand } from "@/lib/application/usecase/product/updateProduct";
import { Permission } from "@/lib/domain/auth/permission";
import type { Product } from "@/lib/domain/entity/product";
import { writeError } from "@/lib/presentation/http/errors";
import {
  AdminProductIdSchema,
  CreateProductSchema,
  UpdateProductSchema,
} from "./schema";

export interface ProductControllerDeps {
  listProducts: (input: { includeDrafts: boolean }) => Promise<Product[]>;
  createProduct: (input: CreateProductCommand) => Promise<Product>;
}

type ProductListControllerDeps = Pick<ProductControllerDeps, "listProducts">;
type ProductCreateControllerDeps = Pick<ProductControllerDeps, "createProduct">;

function toProductResponse(product: Product) {
  return {
    id: product.id,
    sku: product.sku,
    slug: product.slug,
    name: product.name,
    description: product.description,
    image: product.image ?? null,
    price_toman: product.priceToman,
    status: product.status,
    created_at: product.createdAt.toISOString(),
    updated_at: product.updatedAt.toISOString(),
  };
}

async function listProducts(
  deps: ProductListControllerDeps,
  includeDrafts: boolean,
) {
  const products = await deps.listProducts({ includeDrafts });
  return Response.json({ products: products.map(toProductResponse) });
}

export async function listStoreProductsHandler(
  deps: ProductListControllerDeps,
) {
  try {
    return await listProducts(deps, false);
  } catch (error) {
    return writeError(error);
  }
}

export async function listAdminProductsHandler(
  deps: ProductListControllerDeps,
  session: VerifiedAccessToken | null,
) {
  try {
    if (!session) throw unauthorized("login required");
    assertSessionPermission(session, [Permission.ProductsManage]);
    return await listProducts(deps, true);
  } catch (error) {
    return writeError(error);
  }
}

export async function createProductHandler(
  deps: ProductCreateControllerDeps,
  session: VerifiedAccessToken | null,
  request: Request,
) {
  try {
    if (!session) throw unauthorized("login required");
    assertSessionPermission(session, [Permission.ProductsManage]);

    const fields = await readProductBody(request, CreateProductSchema);
    const product = await deps.createProduct(toProductCommand(fields));
    return Response.json(toProductResponse(product), { status: 201 });
  } catch (error) {
    return writeError(error);
  }
}

async function readProductBody<T>(
  request: Request,
  schema: ZodType<T>,
): Promise<T> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    throw validationError("invalid request body", [
      { field: "body", code: "invalid_json", message: "invalid JSON body" },
    ]);
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    throw validationError(
      "validation failed",
      parsed.error.issues.map((issue) => ({
        field: issue.path.join(".") || "body",
        code: issue.code,
        message: issue.message,
      })),
    );
  }
  return parsed.data;
}

function toProductCommand({
  price_toman,
  sku,
  slug,
  name,
  description,
  image,
  status,
}: {
  price_toman: number;
  sku: string;
  slug: string;
  name: string;
  description: string;
  image?: CreateProductCommand["image"];
  status: Product["status"];
}) {
  return {
    priceToman: price_toman,
    sku,
    slug,
    name,
    description,
    status,
    ...(image !== undefined && { image }),
  };
}

function assertAdminProductAccess(
  session: VerifiedAccessToken | null,
  id: string,
) {
  if (!session) throw unauthorized("login required");
  assertSessionPermission(session, [Permission.ProductsManage]);
  if (!AdminProductIdSchema.safeParse(id).success) {
    throw notFound("product_not_found", "product not found");
  }
}

export async function getAdminProductHandler(
  deps: { getAdminProduct: (id: string) => Promise<Product> },
  session: VerifiedAccessToken | null,
  id: string,
) {
  try {
    assertAdminProductAccess(session, id);
    return Response.json(toProductResponse(await deps.getAdminProduct(id)), {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    return writeError(error);
  }
}

export async function updateProductHandler(
  deps: { updateProduct: (input: UpdateProductCommand) => Promise<Product> },
  session: VerifiedAccessToken | null,
  id: string,
  request: Request,
) {
  try {
    assertAdminProductAccess(session, id);
    const fields = await readProductBody(request, UpdateProductSchema);
    const product = await deps.updateProduct({
      ...toProductCommand(fields),
      id,
      expectedUpdatedAt: new Date(fields.expected_updated_at),
    });
    return Response.json(toProductResponse(product));
  } catch (error) {
    return writeError(error);
  }
}
