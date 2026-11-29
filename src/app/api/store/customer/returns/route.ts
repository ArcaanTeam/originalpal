import { randomUUID } from "node:crypto";
import type { NextRequest } from "next/server";
import { requestReturnUseCase } from "@/lib/application/usecase/returns/requestReturn";
import { listCustomerReturns } from "@/lib/infrastructure/container";
import { readCustomerSession } from "@/lib/infrastructure/customer/customerAuthDependencies";
import { getDb } from "@/lib/infrastructure/persistence/drizzle/client";
import { DrizzleReturnRepository } from "@/lib/infrastructure/persistence/returns/drizzleReturnRepository";
import { listReturnsHandler } from "@/lib/presentation/http/returns/listReturns";
import { requestReturnHandler } from "@/lib/presentation/http/returns/requestReturn";

const place = requestReturnUseCase(
  (operation) =>
    getDb().transaction((tx) => operation(new DrizzleReturnRepository(tx))),
  randomUUID,
  () => new Date(),
);

export function POST(request: NextRequest) {
  return requestReturnHandler(request, {
    readCustomer: readCustomerSession,
    place,
  });
}

export function GET(request: NextRequest) {
  return listReturnsHandler(request, {
    readCustomer: readCustomerSession,
    list: listCustomerReturns,
  });
}
