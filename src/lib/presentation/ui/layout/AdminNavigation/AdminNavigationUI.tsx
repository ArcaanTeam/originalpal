import Link from "next/link";
import { activeAdminLink, type getAdminNavigation } from "./adminNavigation";

export default function AdminNavigationUI({
  groups,
  pathname,
  onNavigate,
}: {
  groups: ReturnType<typeof getAdminNavigation>;
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <nav aria-label="ناوبری مدیریت" className="space-y-4">
      {groups.map(({ label, links }) => (
        <div key={label}>
          <p className="px-3 text-xs font-semibold text-muted-foreground">
            {label}
          </p>
          <ul className="mt-1 grid gap-1">
            {links.map(({ href, label, icon: Icon }) => (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={
                    activeAdminLink(pathname, href) ? "page" : undefined
                  }
                  onNavigate={onNavigate}
                  className="flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm hover:bg-hover focus-visible:outline-ring aria-[current=page]:bg-brand/15 aria-[current=page]:font-bold aria-[current=page]:text-brand"
                >
                  <Icon aria-hidden="true" className="size-4 shrink-0" />
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}
