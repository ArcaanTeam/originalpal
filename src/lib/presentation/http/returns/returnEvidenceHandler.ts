import type { NextRequest } from "next/server";
import { z } from "zod";
import { invalid, notFound, unauthorized } from "@/lib/application/errors";
import type { SaveReturnEvidence } from "@/lib/application/port/returns";
import {
  customerSessionCookie,
  parseCustomerSessionToken,
} from "@/lib/presentation/http/customer/customerAuth";
import { writeError } from "@/lib/presentation/http/errors";
import { readReturnEvidence } from "./readReturnEvidence";

type ReadCustomer = (token: string) => Promise<{ id: string } | null>;

const privateHeaders = { "Cache-Control": "private, no-store" };
const extensions = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
  ["video/mp4", "mp4"],
]);

function evidenceError(error: unknown) {
  const response = writeError(error);
  response.headers.set("Cache-Control", privateHeaders["Cache-Control"]);
  return response;
}

async function getCustomer(request: NextRequest, readCustomer: ReadCustomer) {
  const token = parseCustomerSessionToken(
    request.cookies.get(customerSessionCookie)?.value,
  );
  return token ? readCustomer(token) : null;
}

export async function uploadReturnEvidence(
  request: NextRequest,
  returnId: string,
  deps: {
    readCustomer: ReadCustomer;
    save(evidence: SaveReturnEvidence): Promise<string>;
  },
) {
  try {
    if (request.headers.get("sec-fetch-site") === "cross-site") {
      throw invalid("return_evidence_invalid", "expected a same-site request");
    }
    const customer = await getCustomer(request, deps.readCustomer);
    if (!customer)
      throw unauthorized(
        "customer sign-in required",
        "customer_sign_in_required",
      );
    if (!z.uuid().safeParse(returnId).success)
      throw notFound("return_not_found", "return request not found");
    const evidence = await readReturnEvidence(request);
    const id = await deps.save({
      ...evidence,
      customerId: customer.id,
      returnId,
    });
    return Response.json({ id }, { status: 201, headers: privateHeaders });
  } catch (error) {
    return evidenceError(error);
  }
}

export async function downloadReturnEvidence(
  request: NextRequest,
  returnId: string,
  id: string,
  deps: {
    readCustomer: ReadCustomer;
    isStaff(request: NextRequest): Promise<boolean>;
    read(
      returnId: string,
      id: string,
      access: { customerId: string } | { staff: true },
    ): Promise<{ mediaType: string; bytes: Uint8Array } | null>;
  },
) {
  try {
    const [staff, customer] = await Promise.all([
      deps.isStaff(request),
      getCustomer(request, deps.readCustomer),
    ]);
    const access = staff
      ? { staff: true as const }
      : customer
        ? { customerId: customer.id }
        : null;
    if (!access) throw unauthorized("sign-in required");
    if (
      !z.uuid().safeParse(returnId).success ||
      !z.uuid().safeParse(id).success
    )
      throw notFound("return_evidence_not_found", "return evidence not found");
    const file = await deps.read(returnId, id, access);
    if (!file)
      throw notFound("return_evidence_not_found", "return evidence not found");

    return new Response(Uint8Array.from(file.bytes), {
      headers: {
        ...privateHeaders,
        "Content-Type": file.mediaType,
        "Content-Disposition": `attachment; filename="return-evidence.${extensions.get(file.mediaType) ?? "bin"}"`,
        "X-Content-Type-Options": "nosniff",
        "Content-Length": String(file.bytes.length),
      },
    });
  } catch (error) {
    return evidenceError(error);
  }
}
