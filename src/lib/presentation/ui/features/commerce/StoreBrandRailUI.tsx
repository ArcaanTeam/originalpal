import Link from "./StoreLink";
import { storeBrandHref } from "./storeSearchOptions";

export default function StoreBrandRailUI({
  title,
  brands,
}: {
  title: string;
  brands: readonly { slug: string; name: string }[];
}) {
  if (!brands.length) return null;

  return (
    <section aria-labelledby="store-brands-title" className="mt-10 space-y-3">
      <h2 id="store-brands-title" className="text-lg font-black">
        {title}
      </h2>
      <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
        {brands.map(({ slug, name }) => (
          <li key={slug}>
            <Link
              href={storeBrandHref(slug)}
              className="flex min-h-14 items-center justify-center rounded-xl border border-[#e9eee9] bg-white px-3 text-center text-sm font-semibold hover:text-[#087e68] hover:underline"
            >
              {name}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
