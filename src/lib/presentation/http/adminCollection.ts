import { assertSessionPermission } from "@/lib/application/auth/authorization";
import type {
  CollectionPagination,
  CollectionQuery,
  CollectionRules,
} from "@/lib/application/collection/collection";
import { unauthorized } from "@/lib/application/errors";
import type { VerifiedAccessToken } from "@/lib/application/port/auth";
import type { PermissionKey } from "@/lib/domain/auth/permission";
import { privateCollectionHeaders, readCollectionQuery } from "./collection";
import { writeError } from "./errors";

export async function adminCollectionHandler<T>(
  request: Request,
  session: VerifiedAccessToken | null,
  definition: {
    permission: PermissionKey;
    rules: CollectionRules;
    read(
      query: CollectionQuery,
    ): Promise<{ rows: T[]; pagination: CollectionPagination }>;
  },
) {
  try {
    if (!session) throw unauthorized("login required");
    assertSessionPermission(session, [definition.permission]);
    const query = readCollectionQuery(
      new URL(request.url).searchParams,
      definition.rules,
    );
    const result = await definition.read(query);
    return Response.json(result, { headers: privateCollectionHeaders });
  } catch (error) {
    return writeError(error);
  }
}
