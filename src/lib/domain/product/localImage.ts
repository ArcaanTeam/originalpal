export function isLocalProductImage(value: string): boolean {
  return /^\/(?:preview-products|api\/store\/catalog-media)\/[a-zA-Z0-9_%.-]+$/.test(
    value,
  );
}
