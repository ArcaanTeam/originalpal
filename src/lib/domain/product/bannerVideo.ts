export const bannerVideoLimit = 8_000_000;
export const bannerVideoName = /^[a-f0-9-]{36}--banner\.mp4$/;

export function isBannerVideo(url: string) {
  const prefix = "/api/store/catalog-media/";
  return (
    url.startsWith(prefix) && bannerVideoName.test(url.slice(prefix.length))
  );
}
