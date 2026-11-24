import { assertSessionPermission } from "@/lib/application/auth/authorization";
import { unauthorized, validationError } from "@/lib/application/errors";
import type { VerifiedAccessToken } from "@/lib/application/port/auth";
import { Permission } from "@/lib/domain/auth/permission";
import type { Product } from "@/lib/domain/entity/product";
import { writeError } from "@/lib/presentation/http/errors";
import { CreateProductSchema } from "./schema";

export interface ProductControllerDeps {
  listProducts: (input: { includeDrafts: boolean }) => Promise<Product[]>;
  createProduct: (input: {
    sku: string;
    slug: string;
    name: string;
    description: string;
    priceToman: number;
    status: Product["status"];
  }) => Promise<Product>;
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

export async function listStoreProductsHandler(deps: ProductListControllerDeps) {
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

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      throw validationError("invalid request body", [
        { field: "body", code: "invalid_json", message: "invalid JSON body" },
      ]);
    }

    const parsed = CreateProductSchema.safeParse(body);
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

    const product = await deps.createProduct({
      sku: parsed.data.sku,
      slug: parsed.data.slug,
      name: parsed.data.name,
      description: parsed.data.description,
      priceToman: parsed.data.price_toman,
      status: parsed.data.status,
    });
    return Response.json(toProductResponse(product), { status: 201 });
  } catch (error) {
    return writeError(error);
  }
}
