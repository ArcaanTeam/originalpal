import { randomInt } from "node:crypto";
import { inArray } from "drizzle-orm";
import { afterAll, describe, expect, it } from "vitest";
import {
  closeDatabase,
  getDb,
} from "@/lib/infrastructure/persistence/drizzle/client";
import { customers } from "@/lib/infrastructure/persistence/drizzle/schema";
import {
  listCustomerAddresses,
  removeCustomerAddress,
  saveCustomerAddress,
  setDefaultCustomerAddress,
} from "./drizzleCustomerAddresses";

describe.runIf(process.env.RUN_DB_INTEGRATION === "1")(
  "customer addresses",
  () => {
    afterAll(() => closeDatabase());

    it("limits address reads, edits, and deletion to the owning account", async () => {
      const phone = () =>
        `09${String(randomInt(1_000_000_000)).padStart(9, "0")}`;
      const db = getDb();
      const [owner, other] = await db
        .insert(customers)
        .values([{ mobile: phone() }, { mobile: phone() }])
        .returning({ id: customers.id });
      const address = {
        recipient: "آوا نمونه",
        mobile: "09000000000",
        province: "تهران",
        city: "تهران",
        addressLine: "خیابان نمونه",
        postalCode: "0000000000",
      };
      try {
        expect(await saveCustomerAddress(owner.id, null, "خانه", address)).toBe(
          true,
        );
        const [saved] = await listCustomerAddresses(owner.id);
        expect(saved.address).toEqual(address);
        expect(await listCustomerAddresses(other.id)).toEqual([]);
        expect(
          await saveCustomerAddress(other.id, saved.id, "کار", address),
        ).toBe(false);
        expect(await removeCustomerAddress(other.id, saved.id)).toBe(false);
        expect(
          await saveCustomerAddress(owner.id, saved.id, "کار", address),
        ).toBe(true);
        expect((await listCustomerAddresses(owner.id))[0].label).toBe("کار");
        expect(saved.isDefault).toBe(true);
        expect(await saveCustomerAddress(owner.id, null, "خانه", address)).toBe(
          true,
        );
        const second = (await listCustomerAddresses(owner.id)).find(
          ({ id }) => id !== saved.id,
        )!;
        expect(await setDefaultCustomerAddress(other.id, saved.id)).toBe(false);
        expect(await setDefaultCustomerAddress(owner.id, second.id)).toBe(true);
        expect(
          (await listCustomerAddresses(owner.id))
            .filter(({ isDefault }) => isDefault)
            .map(({ id }) => id),
        ).toEqual([second.id]);
        await Promise.all([
          setDefaultCustomerAddress(owner.id, saved.id),
          setDefaultCustomerAddress(owner.id, second.id),
        ]);
        expect(
          (await listCustomerAddresses(owner.id)).filter(
            ({ isDefault }) => isDefault,
          ),
        ).toHaveLength(1);
        await setDefaultCustomerAddress(owner.id, second.id);
        await removeCustomerAddress(owner.id, second.id);
        await expect(listCustomerAddresses(owner.id)).resolves.toEqual([
          expect.objectContaining({ id: saved.id, isDefault: true }),
        ]);
        expect(await removeCustomerAddress(owner.id, saved.id)).toBe(true);
        expect(await listCustomerAddresses(owner.id)).toEqual([]);
      } finally {
        await db
          .delete(customers)
          .where(inArray(customers.id, [owner.id, other.id]));
      }
    });
  },
);
