import {
  formatMessage,
  getDictionary,
} from "@/lib/presentation/i18n/dictionary";
import ReviewMediaUI from "./ReviewMediaUI";

const number = new Intl.NumberFormat("fa-IR");

export default function ReviewMedia({
  files,
}: {
  files: { id: string; mediaType: string }[];
}) {
  const labels = getDictionary().reviewForm;
  return (
    <ReviewMediaUI
      heading={labels.mediaHeading}
      files={files.map(({ id, mediaType }, index) => {
        const video = mediaType === "video/mp4";
        return {
          href: `/api/store/reviews/media/${id}`,
          type: video ? "video" : "photo",
          label: formatMessage(video ? labels.mediaVideo : labels.mediaPhoto, {
            number: number.format(index + 1),
          }),
        };
      })}
    />
  );
}
