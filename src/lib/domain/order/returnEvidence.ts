const imageLimit = 5_000_000;
const videoLimit = 50_000_000;

export function returnEvidenceLimit(mediaType: string): number | null {
  switch (mediaType) {
    case "image/jpeg":
    case "image/png":
    case "image/webp":
      return imageLimit;
    case "video/mp4":
      return videoLimit;
    default:
      return null;
  }
}

function matches(bytes: Uint8Array, prefix: readonly number[], offset = 0) {
  return prefix.every((value, index) => bytes[offset + index] === value);
}

export function validateReturnEvidence(mediaType: string, bytes: Uint8Array) {
  const limit = returnEvidenceLimit(mediaType);
  if (limit === null || bytes.length > limit) return false;

  switch (mediaType) {
    case "image/jpeg":
      return matches(bytes, [255, 216, 255]);
    case "image/png":
      return matches(bytes, [137, 80, 78, 71, 13, 10, 26, 10]);
    case "image/webp":
      return (
        matches(bytes, [82, 73, 70, 70]) && matches(bytes, [87, 69, 66, 80], 8)
      );
    case "video/mp4": {
      if (bytes.length < 16 || !matches(bytes, [102, 116, 121, 112], 4))
        return false;
      const boxLength = new DataView(
        bytes.buffer,
        bytes.byteOffset,
        bytes.byteLength,
      ).getUint32(0);
      return (
        boxLength >= 16 && boxLength <= bytes.length && boxLength % 4 === 0
      );
    }
    default:
      return false;
  }
}
