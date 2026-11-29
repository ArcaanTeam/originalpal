import { atomWithStorage } from "jotai/utils";
import { createSyncStorage } from "@/lib/presentation/storage/createSyncStorage";
import { parseSelection } from "./selection";

export const compareSelectionAtom = atomWithStorage<string[]>(
  "originalpal_compare_selection",
  [],
  createSyncStorage({ parse: parseSelection, scope: "session" }),
);
