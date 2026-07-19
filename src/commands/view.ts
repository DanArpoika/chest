import { select } from "@inquirer/prompts";
import type { Store } from "../types.js";
import {
  cancellable,
  pressAnyKey,
  printHeader,
  wasCancelled,
} from "../utils/flow.js";

export async function viewBagData(store: Store): Promise<void> {
  const ids = [...new Set(store.entries.map((e) => e.bagIdentifier))].sort();

  if (!ids.length) {
    console.log("No entries in the store.\n");

    return;
  }

  const bagId = await cancellable(() =>
    select({
      message:
        "Select Bag Identifier (search by typing, use ctrl+C to cancel):",
      choices: ids.map((id) => {
        const count = store.entries.filter(
          (e) => e.bagIdentifier === id
        ).length;

        return { name: `${id}  (${count} entries)`, value: id };
      }),
    })
  );

  if (wasCancelled(bagId)) return;

  const matching = store.entries
    .filter((e) => e.bagIdentifier === bagId)
    .sort((a, b) => a.expressedDate.localeCompare(b.expressedDate));

  const totalEntries = matching.length;
  const totalOz = matching.reduce((s, e) => s + e.amountOz, 0);
  const usedCount = matching.filter((e) => e.used).length;
  const unusedCount = totalEntries - usedCount;

  printHeader(store);

  console.log(`\nSummary for Bag Identifier "${bagId}":`);
  console.log(`- Total Entries: ${totalEntries}`);
  console.log(`- Total Ounces: ${totalOz.toFixed(2)} oz`);
  console.log(`- Used Entries: ${usedCount}`);
  console.log(`- Unused Entries: ${unusedCount}`);

  console.log(`\nEntries for Bag Identifier "${bagId}":\n`);

  const formatDate = (d: string) => {
    const [, m, day] = d.split("-");

    return `${m}/${day}`;
  };

  console.log("  Expressed    Frozen   Amount (oz)    Status");
  console.log("  ─────────    ──────   ───────────    ──────");

  matching.forEach((e) => {
    const expressed = formatDate(e.expressedDate);
    const frozen = formatDate(e.freezeDate);
    const amount = `${e.amountOz.toFixed(1)} oz`.padEnd(6);
    const status = e.used ? `✓ used ${formatDate(e.usedDate!)}` : "○ available";

    console.log(
      `  ${expressed}        ${frozen}    ${amount}         ${status}`
    );
  });

  console.log("");

  await pressAnyKey();
}
