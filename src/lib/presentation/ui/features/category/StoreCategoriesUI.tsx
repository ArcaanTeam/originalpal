import Link from "next/link";

export interface CategoryView {
  id: string;
  title: string;
  href: string;
  children: CategoryView[];
}

export default function StoreCategoriesUI({
  categories,
}: {
  categories: CategoryView[];
}) {
  return (
    <ul className="grid gap-3">
      {categories.map(({ id, title, href, children }) => (
        <li
          key={id}
          className="rounded-xl border border-[#e9eee9] bg-white px-4 py-2"
        >
          <Link
            href={href}
            className="inline-flex min-h-11 items-center font-semibold text-[#087e68] hover:underline"
          >
            {title}
          </Link>
          {children.length > 0 && (
            <div className="border-s ps-3">
              <StoreCategoriesUI categories={children} />
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
