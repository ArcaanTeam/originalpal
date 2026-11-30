import type { Metadata } from "next";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import StoreContactPage from "@/lib/presentation/ui/features/content/StoreContactPage";
import { submitContact } from "./actions";

export const metadata: Metadata = {
  title: getDictionary().contact.title,
  description: getDictionary().contact.description,
};

export default function StoreContactRoute() {
  return <StoreContactPage submit={submitContact} />;
}
