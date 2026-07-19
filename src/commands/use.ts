import { select, checkbox, input, confirm } from "@inquirer/prompts";
import { format, parseISO, isValid } from "date-fns";
import type { Store } from "../types.js";
import { saveStore } from "../store.js";
import { FMT } from "../utils/date.js";
import { cancellable, wasCancelled } from "../utils/flow.js";

export async function useData(store: Store): Promise<void> {
  console.log("\nUse / Mark Entries\n");

  const available = store.entries.filter((e) => !e.used);
  if (!available.length) {
    console.log("No unused entries in the store.\n");

    return;
  }

  const ids = [...new Set(available.map((e) => e.bagIdentifier))].sort();

  const bagId = await cancellable(() =>
    select({
      message:
        "Select Bag Identifier (search by typing, use ctrl+C to cancel):",
      choices: ids.map((id) => {
        const count = available.filter((e) => e.bagIdentifier === id).length;

        return { name: `${id}  (${count} available)`, value: id };
      }),
    })
  );

  if (wasCancelled(bagId)) return;

  const matching = available
    .filter((e) => e.bagIdentifier === bagId)
    .sort((a, b) => a.expressedDate.localeCompare(b.expressedDate));

  if (!matching.length) {
    console.log("No unused entries for that identifier.\n");

    return;
  }

  const selected = await cancellable(() =>
    checkbox({
      message: `Select entries to mark as used (ctrl+c to cancel):`,
      choices: matching.map((e) => ({
        name: `Expressed: ${e.expressedDate}  |  Frozen: ${e.freezeDate}  |  ${e.amountOz} oz  [${e.id.slice(0, 8)}]`,
        value: e.id,
      })),
      validate: (v) => (v.length > 0 ? true : "Select at least one entry"),
    })
  );

  if (wasCancelled(selected)) return;

  const usedDate = await cancellable(() =>
    input({
      message: "Enter used date (ctrl+c to cancel):",
      default: format(new Date(), FMT),
      validate: (v) =>
        isValid(parseISO(v)) ? true : "Enter a valid date (YYYY-MM-DD)",
    })
  );
  if (wasCancelled(usedDate)) return;

  const confirmed = await cancellable(() =>
    confirm({
      message: `Mark ${selected.length} entr${selected.length === 1 ? "y" : "ies"} as used (used date: ${usedDate})?`,
      default: true,
    })
  );

  if (wasCancelled(confirmed)) return;

  if (!confirmed) {
    console.log("Cancelled.");

    return;
  }

  store.entries = store.entries.map((e) =>
    selected.includes(e.id) ? { ...e, used: true, usedDate } : e
  );

  saveStore(store);
  console.log(
    `\nMarked ${selected.length} entr${selected.length === 1 ? "y" : "ies"} as used.\n`
  );
}
