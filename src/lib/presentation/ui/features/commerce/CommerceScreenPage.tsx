import CommerceScreenUI from "./CommerceScreenUI";
import {
  findCommerceScreen,
  getNavigationGroups,
  type CommerceArea,
} from "./routeCatalog";

export interface CommerceScreenPageProps {
  area: CommerceArea;
  segments?: string[];
  query?: string;
}

export default function CommerceScreenPage({
  area,
  segments = [],
  query,
}: CommerceScreenPageProps) {
  const screen = findCommerceScreen(area, segments);
  if (!screen) return null;
  return (
    <CommerceScreenUI
      screen={screen}
      navGroups={getNavigationGroups(area)}
      query={query}
    />
  );
}
