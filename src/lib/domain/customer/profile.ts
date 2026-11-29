export function normalizeDisplayName(value: string): string | null {
  const normalized = value.trim().replace(/\s+/g, " ");
  return normalized.length <= 120 &&
    !Array.from(normalized).some((character) => {
      const point = character.charCodeAt(0);
      return point < 32 || point === 127;
    })
    ? normalized
    : null;
}
