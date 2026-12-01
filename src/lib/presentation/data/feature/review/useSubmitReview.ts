import { useMutation } from "@tanstack/react-query";
import { returnEvidenceLimit } from "@/lib/domain/order/returnEvidence";
import {
  reviewMediaCount,
  reviewMediaMaxBytes,
} from "@/lib/domain/review/reviewMedia";

export default function useSubmitReview(productId: string) {
  return useMutation({
    mutationFn: async (data: FormData) => {
      const fields = JSON.stringify({
        productId,
        rating: Number(data.get("rating")),
        title: data.get("title"),
        body: data.get("body"),
        pros: data.get("pros") ?? undefined,
        cons: data.get("cons") ?? undefined,
        showName: data.has("showName"),
      });
      const files = data
        .getAll("media")
        .filter(
          (file): file is File =>
            typeof file !== "string" && Boolean(file.name),
        );
      const total = files.reduce((size, file) => size + file.size, 0);
      if (
        files.length > reviewMediaCount ||
        total > reviewMediaMaxBytes ||
        files.some(
          (file) =>
            !file.size || file.size > (returnEvidenceLimit(file.type) ?? 0),
        )
      )
        throw new Error("invalid_media");

      const upload = new FormData();
      if (files.length) {
        upload.set("review", fields);
        files.forEach((file) => upload.append("media", file));
      }
      const response = await fetch("/api/store/reviews", {
        method: "POST",
        headers: files.length
          ? undefined
          : { "Content-Type": "application/json" },
        body: files.length ? upload : fields,
      });
      if (response.status === 409) throw new Error("duplicate");
      if (!response.ok) {
        if (
          files.length &&
          (response.status === 400 || response.status === 413)
        )
          throw new Error("invalid_media");
        throw new Error("failed");
      }
    },
  });
}
