import {
  CancelPromptError,
  ExitPromptError,
  createPrompt,
  useKeypress,
  usePrefix,
} from "@inquirer/core";
import type { Store } from "../types.js";
import { calculateSupplyDuration } from "./supply.js";
export const CANCELLED = Symbol("CANCELLED");
export type Cancellable<T> = T | typeof CANCELLED;

export async function cancellable<T>(
  promptFn: () => Promise<T>,
  message: string | null = "\nCancelled.\n"
): Promise<Cancellable<T>> {
  try {
    return await promptFn();
  } catch (error) {
    if (
      error instanceof CancelPromptError ||
      error instanceof ExitPromptError
    ) {
      if (message !== null) {
        console.log(message);
      }

      return CANCELLED;
    }
    throw error;
  }
}

export function wasCancelled<T>(
  result: Cancellable<T>
): result is typeof CANCELLED {
  return result === CANCELLED;
}

export async function pressAnyKey(
  message = "Press any key to continue..."
): Promise<void> {
  const prompt = createPrompt<void, { message?: string }>((config, done) => {
    const prefix = usePrefix({});
    useKeypress(() => done());

    return `${prefix} ${config.message}`;
  });

  try {
    await prompt({ message });
  } catch (error) {
    if (
      error instanceof CancelPromptError ||
      error instanceof ExitPromptError
    ) {
      return;
    }

    throw error;
  }
}

export function printHeader(store: Store): void {
  const unused = store.entries.filter((e) => !e.used);
  const usedCount = store.entries.filter((e) => e.used).length;
  const totalOz = unused.reduce((s, e) => s + e.amountOz, 0);

  const supplyResult = calculateSupplyDuration(totalOz, store.feedingStages);

  const width = 40;
  const top = "┌" + "─".repeat(width) + "┐";
  const middle = "├" + "─".repeat(width) + "┤";
  const bottom = "└" + "─".repeat(width) + "┘";

  const title = "Chest";
  const line1 = `Available: ${totalOz.toFixed(1)} oz (${unused.length} bags)`;
  const line2 = `Used: ${usedCount} bags`;
  const line3 = supplyResult
    ? `Supply: until ${supplyResult.supplyUntilDate.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}`
    : "Set feeding stages to calculate supply";

  console.clear();
  console.log(top);
  console.log(
    "│" + title.padStart((width + title.length) / 2).padEnd(width) + "│"
  );
  console.log(middle);
  console.log("│ " + line1.padEnd(width - 2) + " │");
  console.log("│ " + line2.padEnd(width - 2) + " │");
  console.log("│ " + line3.padEnd(width - 2) + " │");
  console.log(bottom);
  console.log("");
}
