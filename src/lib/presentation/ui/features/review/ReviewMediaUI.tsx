import Image from "next/image";

export default function ReviewMediaUI({
  heading,
  files,
}: {
  heading: string;
  files: { href: string; type: "photo" | "video"; label: string }[];
}) {
  if (!files.length) return null;
  return (
    <ul className="flex flex-wrap gap-3" aria-label={heading}>
      {files.map(({ href, type, label }) => (
        <li key={href} className="max-w-full">
          {type === "video" ? (
            <video
              className="aspect-video w-48 max-w-full rounded-lg bg-black"
              aria-label={label}
              controls
              playsInline
              preload="none"
              src={href}
            />
          ) : (
            <a
              href={href}
              className="block rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <Image
                src={href}
                alt={label}
                unoptimized
                width={88}
                height={88}
                className="size-[88px] rounded-lg border object-cover"
              />
            </a>
          )}
        </li>
      ))}
    </ul>
  );
}
