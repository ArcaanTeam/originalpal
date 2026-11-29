import { and, asc, desc, eq, getTableColumns, gt, sql } from "drizzle-orm";
import "server-only";
import type {
  InventoryItem,
  InventoryWriteRepository,
  StockAdjustment,
} from "@/lib/application/port/inventory";
import { DEFAULT_LOW_STOCK_THRESHOLD } from "@/lib/domain/inventory/stock";
import {
  getDb,
  type DbExecutor,
} from "@/lib/infrastructure/persistence/drizzle/client";
import {
  products,
  productVariants,
  stockAdjustments,
  stockItems,
  users,
} from "@/lib/infrastructure/persistence/drizzle/schema";

export class DrizzleInventoryRepository implements InventoryWriteRepository {
  constructor(private readonly db: DbExecutor = getDb()) {}

  async lockVariant(variantId: string): Promise<boolean> {
    const [row] = await this.db
      .select({ id: productVariants.id })
      .from(productVariants)
      .where(eq(productVariants.id, variantId))
      .for("no key update");
    return Boolean(row);
  }

  async findAdjustment(id: string) {
    const [row] = await this.db
      .select()
      .from(stockAdjustments)
      .where(eq(stockAdjustments.id, id));
    return row ?? null;
  }

  async getBalance(variantId: string) {
    const [row] = await this.db
      .select({ onHand: stockItems.onHand, reserved: stockItems.reserved })
      .from(stockItems)
      .where(eq(stockItems.variantId, variantId));
    return row ?? null;
  }

  async saveOnHand(variantId: string, onHand: number) {
    await this.db
      .insert(stockItems)
      .values({ variantId, onHand })
      .onConflictDoUpdate({ target: stockItems.variantId, set: { onHand } });
  }

  async appendAdjustment(adjustment: StockAdjustment) {
    const [row] = await this.db
      .insert(stockAdjustments)
      .values(adjustment)
      .onConflictDoNothing({ target: stockAdjustments.id })
      .returning({ id: stockAdjustments.id });
    return Boolean(row);
  }

  async list(): Promise<InventoryItem[]> {
    return this.db
      .select({
        variantId: productVariants.id,
        sku: productVariants.sku,
        name: products.name,
        onHand: sql<number>`coalesce(${stockItems.onHand}, 0)`,
        reserved: sql<number>`coalesce(${stockItems.reserved}, 0)`,
        lowThreshold: sql<number>`coalesce(${stockItems.lowThreshold}, ${DEFAULT_LOW_STOCK_THRESHOLD})`,
      })
      .from(productVariants)
      .innerJoin(products, eq(productVariants.productId, products.id))
      .leftJoin(stockItems, eq(stockItems.variantId, productVariants.id))
      .orderBy(asc(products.name), asc(productVariants.sku));
  }

  async listAvailableProductIds(productIds: string[]): Promise<Set<string>> {
    if (productIds.length === 0) return new Set();
    const matches = await this.db
      .selectDistinct({ id: productVariants.productId })
      .from(productVariants)
      .innerJoin(stockItems, eq(stockItems.variantId, productVariants.id))
      .innerJoin(products, eq(products.id, productVariants.productId))
      .where(
        and(
          sql`${productVariants.productId} = ANY(${sql.param(productIds)}::uuid[])`,
          eq(products.status, "Published"),
          gt(stockItems.onHand, stockItems.reserved),
        ),
      );
    return new Set(matches.map(({ id }) => id));
  }

  listRecentAdjustments() {
    return this.db
      .select({
        ...getTableColumns(stockAdjustments),
        actorUsername: users.username,
      })
      .from(stockAdjustments)
      .leftJoin(users, eq(users.id, stockAdjustments.actorId))
      .orderBy(desc(stockAdjustments.createdAt), desc(stockAdjustments.id))
      .limit(30);
  }
}
