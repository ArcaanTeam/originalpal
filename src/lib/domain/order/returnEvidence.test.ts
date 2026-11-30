import { expect, it } from "vitest";
import { returnEvidenceLimit, validateReturnEvidence } from "./returnEvidence";

it("sets the design limits for images and video", () => {
  expect(returnEvidenceLimit("image/jpeg")).toBe(5_000_000);
  expect(returnEvidenceLimit("video/mp4")).toBe(50_000_000);
  expect(returnEvidenceLimit("image/svg+xml")).toBeNull();
});

it("checks media signatures and rejects mismatched or oversized data", () => {
  const jpeg = Uint8Array.of(255, 216, 255, 224);
  expect(validateReturnEvidence("image/jpeg", jpeg)).toBe(true);
  expect(validateReturnEvidence("image/png", jpeg)).toBe(false);
  expect(validateReturnEvidence("image/jpeg", new Uint8Array(5_000_001))).toBe(
    false,
  );
  expect(validateReturnEvidence("image/jpeg", new Uint8Array())).toBe(false);
});

it("checks the MP4 file type box before accepting video", () => {
  expect(
    validateReturnEvidence(
      "video/mp4",
      Uint8Array.of(
        0,
        0,
        0,
        20,
        102,
        116,
        121,
        112,
        105,
        115,
        111,
        109,
        0,
        0,
        0,
        0,
        105,
        115,
        111,
        109,
      ),
    ),
  ).toBe(true);
  expect(
    validateReturnEvidence(
      "video/mp4",
      Uint8Array.of(0, 0, 0, 20, 102, 116, 121, 112),
    ),
  ).toBe(false);
});
