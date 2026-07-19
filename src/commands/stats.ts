import type { Store } from "../types.js";
import { pressAnyKey } from "../utils/flow.js";

interface BagStats {
  totalOz: number;
  oldestDate: string;
}

export async function printTotalsPerBag(store: Store): Promise<void> {
  const unusedByBag: Record<string, BagStats> = {};

  store.entries.forEach((e) => {
    if (!e.used) {
      if (!unusedByBag[e.bagIdentifier]) {
        unusedByBag[e.bagIdentifier] = {
          totalOz: 0,
          oldestDate: e.expressedDate,
        };
      }

      unusedByBag[e.bagIdentifier].totalOz += e.amountOz;

      if (e.expressedDate < unusedByBag[e.bagIdentifier].oldestDate) {
        unusedByBag[e.bagIdentifier].oldestDate = e.expressedDate;
      }
    }
  });

  const sortedByOz = Object.entries(unusedByBag)
    .sort((a, b) => b[1].totalOz - a[1].totalOz)
    .slice(0, 5);

  const sortedByDate = Object.entries(unusedByBag)
    .sort((a, b) => a[1].oldestDate.localeCompare(b[1].oldestDate))
    .slice(0, 5);

  console.log("Top 5 Bag Identifiers by Unused Ounces:");
  sortedByOz.forEach(([id, data]) => {
    console.log(
      `- ${id}: ${data.totalOz.toFixed(2)} oz (oldest: ${data.oldestDate})`
    );
  });

  console.log("\nOldest 5 Bag Identifiers by Expressed Date:");
  sortedByDate.forEach(([id, data]) => {
    console.log(
      `- ${id}: oldest expressed date ${data.oldestDate} (${data.totalOz.toFixed(2)} oz)`
    );
  });

  console.log("");

  await pressAnyKey();
}
