export interface StorefrontPromotion {
  id: string;
  device?: string;
  textColor?: string;
  buttonColor?: string;
  buttonTextColor?: string;
  textPosition?: string;
  buttonPosition?: string;
  title: string;
  description: string;
  actionLabel: string;
  href: string;
  image: { url: string; alt: string };
}
