export interface EvidenceLink {
  href: string;
  label: string;
}

export default function ReturnEvidenceLinks({
  links,
  label,
}: {
  links: EvidenceLink[];
  label: string;
}) {
  if (links.length === 0) return null;
  return (
    <ul aria-label={label} className="flex flex-wrap gap-3">
      {links.map((item) => (
        <li key={item.href}>
          <a
            href={item.href}
            download
            className="inline-flex min-h-11 items-center text-sm font-semibold text-brand underline underline-offset-4"
          >
            {item.label}
          </a>
        </li>
      ))}
    </ul>
  );
}
