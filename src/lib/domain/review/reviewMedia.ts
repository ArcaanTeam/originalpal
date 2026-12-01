export interface ReviewMedia {
  mediaType: string;
  bytes: Uint8Array;
}

export const reviewMediaCount = 5;
export const reviewMediaMaxBytes = 70_000_000;
export const reviewMediaTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "video/mp4",
] as const;

export type ReviewMediaAccess = { customerId: string } | { staff: true };
