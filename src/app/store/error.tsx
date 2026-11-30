"use client";

import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import StoreErrorUI from "@/lib/presentation/ui/features/commerce/StoreErrorUI";

export default function StoreError({
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return <StoreErrorUI retry={retry} translations={getDictionary().store} />;
}
