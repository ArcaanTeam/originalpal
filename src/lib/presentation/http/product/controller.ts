import type { ZodType } from "zod";
import { assertSessionPermission } from "@/lib/application/auth/authorization";
import type {
  CollectionPagination,
  CollectionQuery,
} from "@/lib/application/collection/collection";
import {
  notFound,
  unauthorized,
  validationError,
} from "@/lib/application/errors";
import type { VerifiedAccessToken } from "@/lib/application/port/auth";
import type {
  StoreCatalogPageResult,
  StoreCatalogQuery,
} from "@/lib/application/port/store-catalog";
import type { CreateProductCommand } from "@/lib/application/usecase/product/createProduct";
import type { UpdateProductCommand } from "@/lib/application/usecase/product/updateProduct";
import { Permission } from "@/lib/domain/auth/permission";
import type { Product } from "@/lib/domain/entity/product";
import {
  collectionPayload,
  privateCollectionHeaders,
  wantsCollection,
  readCollectionQuery,
} from "@/lib/presentation/http/collection";
import { writeError } from "@/lib/presentation/http/errors";
import { adminProductCollectionRules } from "./adminProductCollection";
import {
  AdminProductIdSchema,
  CreateProductSchema,
  UpdateProductSchema,
} from "./schema";
import {
  parseStoreSearchOptions,
  storeCatalogPageSize,
} from "./storeCatalogQuery";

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

function toAdminProductResponse(product: Product) {
  return { ...toProductResponse(product), display_id: product.displayId };
}

async function listProducts(
  deps: ProductListControllerDeps,
  includeDrafts: boolean,
) {
  const products = await deps.listProducts({ includeDrafts });
  return Response.json({ products: products.map(toProductResponse) });
}

const publicCatalogKeys = [
  "q",
  "stock",
  "max",
  "sort",
  "brand",
  "spec",
  "category",
  "deals",
  "page",
];

type StoreProductListDeps = ProductListControllerDeps & {
  listPage(query: StoreCatalogQuery): Promise<StoreCatalogPageResult>;
  getCategory(slug: string): Promise<{ path: string }>;
};

export async function listStoreProductsHandler(
  deps: StoreProductListDeps,
  request: Request,
) {
  try {
    const params = new URL(request.url).searchParams;
    if (!publicCatalogKeys.some((key) => params.has(key)))
      return await listProducts(deps, false);

    const slug = params.get("category")?.trim().toLowerCase();
    if (slug && (slug.length > 160 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)))
      throw notFound("category_not_found", "category not found");
    const category = slug ? await deps.getCategory(slug) : undefined;
    const query = Object.fromEntries(
      publicCatalogKeys.map((key) => [key, params.getAll(key)]),
    );
    const { items, page, pageCount } = await deps.listPage({
      ...parseStoreSearchOptions(query),
      categoryPath: category?.path,
      dealsOnly: params.get("deals") === "1",
      pageSize: storeCatalogPageSize,
    });
    return Response.json({
      products: items.map(({ product, priceToman, available }) => ({
        ...toProductResponse(product),
        effective_price_toman: priceToman,
        available,
      })),
      pagination: {
        page,
        page_count: pageCount,
        page_size: storeCatalogPageSize,
      },
    });
  } catch (error) {
    return writeError(error);
  }
}

export async function listAdminProductsHandler(
  deps: ProductListControllerDeps & {
    readCollection?(
      query: CollectionQuery,
    ): Promise<{ rows: Product[]; pagination: CollectionPagination }>;
  },
  session: VerifiedAccessToken | null,
  request?: Request,
) {
  try {
    if (!session) throw unauthorized("login required");
    assertSessionPermission(session, [Permission.ProductsManage]);
    const params = request && new URL(request.url).searchParams;
    if (params && deps.readCollection && wantsCollection(params, ["status"])) {
      const query = readCollectionQuery(params, adminProductCollectionRules);
      const result = await deps.readCollection(query);
      return Response.json(
        {
          products: result.rows.map(toAdminProductResponse),
          pagination: result.pagination,
        },
        { headers: privateCollectionHeaders },
      );
    }
    const products = await deps.listProducts({ includeDrafts: true });
    return Response.json(
      collectionPayload(
        request && new URL(request.url).searchParams,
        "products",
        products.map(toAdminProductResponse),
        {
          id: (product) => product.id,
          search: ["name", "sku", "slug", "display_id"],
          sorts: [
            "display_id",
            "name",
            "sku",
            "slug",
            "price_toman",
            "status",
            "created_at",
          ],
          filters: { status: ["Draft", "Published", "Archived"] },
        },
      ),
      { headers: privateCollectionHeaders },
    );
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
    return Response.json(toAdminProductResponse(product), { status: 201 });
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
    return Response.json(
      toAdminProductResponse(await deps.getAdminProduct(id)),
      {
        headers: { "Cache-Control": "private, no-store" },
      },
    );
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
    return Response.json(toAdminProductResponse(product));
  } catch (error) {
    return writeError(error);
  }
}

export async function deleteProductHandler(
  remove: (id: string) => Promise<"deleted" | "archived" | "missing">,
  session: VerifiedAccessToken | null,
  id: string,
) {
  try {
    if (!session) throw unauthorized("login required");
    assertSessionPermission(session, [Permission.ProductsManage]);
    const parsed = AdminProductIdSchema.safeParse(id);
    if (!parsed.success)
      throw notFound("product_not_found", "product does not exist");
    const result = await remove(parsed.data);
    if (result === "missing")
      throw notFound("product_not_found", "product does not exist");
    return Response.json({ result });
  } catch (error) {
    return writeError(error);
  }
}
