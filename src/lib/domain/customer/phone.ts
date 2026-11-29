export function normalizeDigits(value: string): string {
  return value
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660));
}

export function normalizeIranianMobile(value: string): string | null {
  const mobile = normalizeDigits(value.trim()).replace(
    /^(?:\+98|0098)(?=9)/,
    "0",
  );
  return /^09[0-9]{9}$/.test(mobile) ? mobile : null;
}
