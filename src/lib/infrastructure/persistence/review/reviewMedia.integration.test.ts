import { randomInt, randomUUID } from "node:crypto";
import { eq, inArray } from "drizzle-orm";
import { afterAll, describe, expect, it } from "vitest";
import { createProduct } from "@/lib/domain/entity/product";
import {
  closeDatabase,
  getDb,
} from "@/lib/infrastructure/persistence/drizzle/client";
import {
  customers,
  products,
} from "@/lib/infrastructure/persistence/drizzle/schema";
import { readCustomerReviews } from "./readCustomerReviews";
import { readPublishedReviews } from "./readPublishedReviews";
import { readReviewMedia } from "./readReviewMedia";
import { listPendingReviews, updateReviewDecision } from "./reviewModeration";
import { saveReview } from "./saveReview";

describe.runIf(process.env.RUN_DB_INTEGRATION === "1")("review media", () => {
  afterAll(() => closeDatabase());

  it("writes media once under concurrent submission and exposes it after approval", async () => {
    const db = getDb();
    const productId = randomUUID();
    const phone = () =>
      `09${String(randomInt(1_000_000_000)).padStart(9, "0")}`;
    const [owner, other] = await db
      .insert(customers)
      .values([{ mobile: phone() }, { mobile: phone() }])
      .returning({ id: customers.id });

    try {
      await db.insert(products).values(
        createProduct({
          id: productId,
          name: "هدفون آزمایشی",
          sku: productId,
          slug: productId,
          description: "",
          priceToman: 10_000,
          status: "Published",
          createdAt: new Date(),
        }),
      );
      const image = {
        mediaType: "image/jpeg",
        bytes: new Uint8Array([255, 216, 255, 224]),
      };
      const review = {
        customerId: owner.id,
        productId,
        title: "حمل آسان",
        body: "هنگام رفت‌وآمد به راحتی تا می‌شود.",
        rating: 4,
        media: [image],
      };
      expect(
        (await Promise.all([saveReview(review), saveReview(review)])).sort(),
      ).toEqual(["created", "duplicate"]);

      const [saved] = await readCustomerReviews(db, owner.id, 0, 5);
      const [{ id: fileId }] = saved.media;
      expect(saved.media).toHaveLength(1);
      expect(saved.status).toBe("pending");
      expect(
        (await listPendingReviews()).find(({ id }) => id === saved.id)?.media,
      ).toEqual(saved.media);
      expect(await readReviewMedia(fileId)).toBeNull();
      expect(
        await readReviewMedia(fileId, { customerId: other.id }),
      ).toBeNull();
      expect(await readReviewMedia(fileId, { customerId: owner.id })).toEqual({
        mediaType: image.mediaType,
        bytes: Buffer.from(image.bytes),
      });
      expect(await readReviewMedia(fileId, { staff: true })).not.toBeNull();

      expect(await updateReviewDecision(saved.id, "approved")).toBe(true);
      expect((await readPublishedReviews(productId)).reviews[0].media).toEqual(
        saved.media,
      );
      expect(await readReviewMedia(fileId)).not.toBeNull();
      await db
        .update(products)
        .set({ status: "Archived" })
        .where(eq(products.id, productId));
      expect(await readReviewMedia(fileId)).toBeNull();
    } finally {
      await db.delete(products).where(eq(products.id, productId));
      await db
        .delete(customers)
        .where(inArray(customers.id, [owner.id, other.id]));
    }
  });
});
