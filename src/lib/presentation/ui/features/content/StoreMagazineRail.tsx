import { readStoreBuyingGuides } from "@/lib/infrastructure/container";
import { getDictionary } from "@/lib/presentation/i18n/dictionary";
import StoreMagazineRailUI from "./StoreMagazineRailUI";
import { toMagazineView } from "./toMagazineView";

export async function StoreMagazineRail() {
  const labels = getDictionary().magazine;
  const guides = await readStoreBuyingGuides();
  return (
    <StoreMagazineRailUI
      articles={guides.map(toMagazineView)}
      translations={{ title: labels.buyingGuides, all: labels.allArticles }}
    />
  );
}
