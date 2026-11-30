import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import EvidenceUploadForm from "@/lib/presentation/ui/components/ui/EvidenceUploadForm";

export default function UploadReturnEvidence({
  returnId,
}: {
  returnId: string;
}) {
  return (
    <EvidenceUploadForm
      endpoint={`/api/store/customer/returns/${returnId}/evidence`}
      accept="image/jpeg,image/png,image/webp,video/mp4"
      labels={getDictionary().returns}
    />
  );
}
