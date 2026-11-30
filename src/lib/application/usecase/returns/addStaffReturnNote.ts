import "server-only";
import { notFound } from "@/lib/application/errors";
import type { AddStaffReturnNote } from "@/lib/application/port/returns";

export async function addStaffReturnNote(
  input: AddStaffReturnNote,
  insert: (note: AddStaffReturnNote) => Promise<boolean>,
) {
  if (!(await insert(input)))
    throw notFound("return_not_found", "return request not found");
}
