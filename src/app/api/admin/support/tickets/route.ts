import { Permission } from "@/lib/domain/auth/permission";
import { getSessionFromRequest } from "@/lib/infrastructure/auth/session";
import { readStaffTicketPage } from "@/lib/infrastructure/container";
import { adminCollectionHandler } from "@/lib/presentation/http/adminCollection";
import { staffTicketCollectionRules } from "@/lib/presentation/http/panelCollectionRules";

export async function GET(request: Request) {
  return adminCollectionHandler(request, await getSessionFromRequest(request), {
    permission: Permission.SupportManage,
    rules: staffTicketCollectionRules,
    read: readStaffTicketPage,
  });
}
