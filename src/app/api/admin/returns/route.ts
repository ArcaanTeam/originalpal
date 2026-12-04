import { Permission } from "@/lib/domain/auth/permission";
import { getSessionFromRequest } from "@/lib/infrastructure/auth/session";
import { readStaffReturnPage } from "@/lib/infrastructure/container";
import { adminCollectionHandler } from "@/lib/presentation/http/adminCollection";
import { staffReturnCollectionRules } from "@/lib/presentation/http/panelCollectionRules";

export async function GET(request: Request) {
  return adminCollectionHandler(request, await getSessionFromRequest(request), {
    permission: Permission.ProductsManage,
    rules: staffReturnCollectionRules,
    read: readStaffReturnPage,
  });
}
