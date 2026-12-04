import {
  CollectionQueryError,
  parseCollection,
  type CollectionRules,
} from "@/lib/application/collection/collection";

export type CollectionPageParams = Record<
  string,
  string | string[] | undefined
>;

export function panelCollectionQuery(
  input: CollectionPageParams,
  rules: CollectionRules,
) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(input)) {
    if (value !== undefined)
      for (const item of [value].flat()) params.append(key, item);
  }
  try {
    return parseCollection(params, rules);
  } catch (error) {
    if (!(error instanceof CollectionQueryError)) throw error;
    return parseCollection(new URLSearchParams(), rules);
  }
}
