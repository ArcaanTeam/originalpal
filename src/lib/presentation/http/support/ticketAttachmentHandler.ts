import type { NextRequest } from "next/server";
import { z } from "zod";
import {
  conflict,
  invalid,
  notFound,
  unauthorized,
} from "@/lib/application/errors";
import {
  customerSessionCookie,
  parseCustomerSessionToken,
} from "@/lib/presentation/http/customer/customerAuth";
import { writeError } from "@/lib/presentation/http/errors";
import { readReturnEvidence } from "@/lib/presentation/http/returns/readReturnEvidence";

type ReadCustomer = (token: string) => Promise<{ id: string } | null>;

const files = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
]);
const headers = { "Cache-Control": "private, no-store" };

function errorResponse(error: unknown) {
  const response = writeError(error);
  response.headers.set("Cache-Control", headers["Cache-Control"]);
  return response;
}

async function requireCustomer(
  request: NextRequest,
  readCustomer: ReadCustomer,
) {
  const token = parseCustomerSessionToken(
    request.cookies.get(customerSessionCookie)?.value,
  );
  const customer = token ? await readCustomer(token) : null;
  if (!customer)
    throw unauthorized(
      "customer sign-in required",
      "customer_sign_in_required",
    );
  return customer;
}

export async function uploadTicketAttachment(
  request: NextRequest,
  ticketId: string,
  deps: {
    readCustomer: ReadCustomer;
    save(
      customerId: string,
      ticketId: string,
      mediaType: string,
      bytes: Uint8Array,
    ): Promise<{ id: string } | "missing" | "closed" | "limit">;
  },
) {
  try {
    const customer = await requireCustomer(request, deps.readCustomer);
    if (!z.uuid().safeParse(ticketId).success)
      throw notFound("ticket_not_found", "ticket not found");
    const type =
      request.headers
        .get("content-type")
        ?.split(";", 1)[0]
        .trim()
        .toLowerCase() ?? "";
    if (
      request.headers.get("sec-fetch-site") === "cross-site" ||
      !files.has(type)
    )
      throw invalid(
        "ticket_attachment_invalid",
        "expected a same-site image upload",
      );
    const { mediaType, bytes } = await readReturnEvidence(
      request,
      "ticket_attachment",
    );
    const result = await deps.save(customer.id, ticketId, mediaType, bytes);
    if (result === "missing")
      throw notFound("ticket_not_found", "ticket not found");
    if (result === "closed")
      throw conflict("ticket_closed", "ticket is closed");
    if (result === "limit")
      throw conflict("ticket_attachment_limit", "attachment limit reached");
    return Response.json(result, { status: 201, headers });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function downloadTicketAttachment(
  request: NextRequest,
  ticketId: string,
  id: string,
  deps: {
    readCustomer: ReadCustomer;
    read(
      customerId: string,
      ticketId: string,
      id: string,
    ): Promise<{ mediaType: string; bytes: Uint8Array } | null>;
  },
) {
  try {
    const customer = await requireCustomer(request, deps.readCustomer);
    const file =
      z.uuid().safeParse(ticketId).success && z.uuid().safeParse(id).success
        ? await deps.read(customer.id, ticketId, id)
        : null;
    if (!file)
      throw notFound("ticket_attachment_not_found", "attachment not found");
    return new Response(Uint8Array.from(file.bytes), {
      headers: {
        ...headers,
        "Content-Type": file.mediaType,
        "Content-Length": String(file.bytes.length),
        "Content-Disposition": `attachment; filename="ticket-attachment.${files.get(file.mediaType) ?? "bin"}"`,
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    return errorResponse(error);
  }
}
