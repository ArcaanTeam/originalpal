import { Permission } from "@/lib/domain/auth/permission";
import { getSessionFromRequest } from "@/lib/infrastructure/auth/session";
import { readStaffOrderPage } from "@/lib/infrastructure/container";
import { adminCollectionHandler } from "@/lib/presentation/http/adminCollection";
import { staffOrderCollectionRules } from "@/lib/presentation/http/panelCollectionRules";

export async function GET(request: Request) {
  return adminCollectionHandler(request, await getSessionFromRequest(request), {
    permission: Permission.ProductsManage,
    rules: staffOrderCollectionRules,
    read: readStaffOrderPage,
  });
}
