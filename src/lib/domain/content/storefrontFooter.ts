export const socialPlatforms = {
  rubika: "روبیکا",
  eitaa: "ایتا",
  bale: "بله",
  telegram: "تلگرام",
  instagram: "اینستاگرام",
  whatsapp: "واتس‌اپ",
  twitter: "توییتر",
  youtube: "یوتیوب",
  aparat: "آپارات",
  x: "ایکس",
  facebook: "فیسبوک",
} as const;

export type SocialPlatform = keyof typeof socialPlatforms;

export type StorefrontFooter = {
  groups: {
    id: string;
    title: string;
    links: { id: string; label: string; href: string }[];
  }[];
  social: {
    platform: SocialPlatform;
    href: string;
    enabled: boolean;
    iconUrl: string;
  }[];
};
