import { readFileSync, writeFileSync, existsSync } from "fs";
import { resolve } from "path";
import type { Store } from "./types.js";

const STORE_PATH = resolve("./", "data.json");

export function loadStore(): Store {
  if (!existsSync(STORE_PATH)) return { entries: [], feedingStages: [] };

  try {
    return JSON.parse(readFileSync(STORE_PATH, "utf8")) as Store;
  } catch {
    console.error("Could not parse data.json - starting fresh.");

    return { entries: [], feedingStages: [] };
  }
}

export function saveStore(store: Store): void {
  writeFileSync(STORE_PATH, JSON.stringify(store, null, 2));
}
