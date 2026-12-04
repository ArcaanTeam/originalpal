import { Permission } from "@/lib/domain/auth/permission";
import { getSessionFromRequest } from "@/lib/infrastructure/auth/session";
import { readStaffContactPage } from "@/lib/infrastructure/container";
import { adminCollectionHandler } from "@/lib/presentation/http/adminCollection";
import { staffContactCollectionRules } from "@/lib/presentation/http/panelCollectionRules";

export async function GET(request: Request) {
  return adminCollectionHandler(request, await getSessionFromRequest(request), {
    permission: Permission.ContentManage,
    rules: staffContactCollectionRules,
    read: readStaffContactPage,
  });
}
