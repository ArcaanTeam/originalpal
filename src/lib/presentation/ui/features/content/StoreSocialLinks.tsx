import Image from "next/image";
import {
  AtSign,
  Camera,
  Clapperboard,
  MessageCircle,
  MessagesSquare,
  Play,
  Send,
  Shapes,
} from "lucide-react";
import {
  socialPlatforms,
  type StorefrontFooter,
} from "@/lib/domain/content/storefrontFooter";

const marks = {
  telegram: Send,
  instagram: Camera,
  whatsapp: MessageCircle,
  twitter: AtSign,
  youtube: Play,
  aparat: Clapperboard,
  rubika: Shapes,
  eitaa: Send,
  bale: MessagesSquare,
};

export default function StoreSocialLinks({
  items,
}: {
  items: StorefrontFooter["social"];
}) {
  const active = items.filter(({ href, enabled }) => enabled && href);
  if (!active.length) return null;
  return (
    <nav aria-label="شبکه‌های اجتماعی" className="space-y-2">
      <p className="font-bold text-[#34433d]">شبکه‌های اجتماعی</p>
      <ul className="flex flex-wrap gap-2">
        {active.map(({ platform, href, iconUrl }) => {
          const label = socialPlatforms[platform];
          const Mark =
            platform in marks ? marks[platform as keyof typeof marks] : null;
          return (
            <li key={platform}>
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                title={label}
                className="grid size-11 place-items-center rounded-full border border-[#dce9e1] text-[#145b4e] hover:bg-[#eff6f2]"
              >
                {iconUrl ? (
                  <Image
                    unoptimized
                    src={iconUrl}
                    alt=""
                    width={24}
                    height={24}
                    className="size-6 object-contain"
                  />
                ) : Mark ? (
                  <Mark size={20} aria-hidden="true" />
                ) : (
                  <span aria-hidden="true" className="text-xl font-black">
                    {platform === "facebook" ? "f" : "𝕏"}
                  </span>
                )}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
