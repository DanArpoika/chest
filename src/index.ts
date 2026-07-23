import { select, Separator } from "@inquirer/prompts";
import { loadStore } from "./store.js";
import {
  enterData,
  useData,
  printTotalsPerBag,
  viewBagData,
  manageFeedingStages,
} from "./commands/index.js";
import { printHeader, cancellable, wasCancelled } from "./utils/flow.js";

async function main(): Promise<void> {
  const store = loadStore();
  const running = true;

  while (running) {
    printHeader(store);

    const action = await cancellable(
      () =>
        select({
          message: "What would you like to do?",
          choices: [
            { name: "Enter Data  - add new bag entries", value: "enter" },
            { name: "Use Data    - mark entries as used", value: "use" },
            { name: "View Stats  - see summary of entries", value: "stats" },
            {
              name: "View Bag Data  - see all entries for a bag identifier",
              value: "view",
            },
            {
              name: "Manage Feeding Stages  - add or update feeding stages",
              value: "feeding-stages",
            },
            new Separator(),
            { name: "Exit", value: "exit" },
          ],
        }),
      null
    );

    if (wasCancelled(action)) {
      console.log("\nGoodbye!\n");
      process.exit(0);
    }

    printHeader(store);

    switch (action) {
      case "enter":
        await enterData(store);
        break;
      case "use":
        await useData(store);
        break;
      case "stats":
        await printTotalsPerBag(store);
        break;
      case "view":
        await viewBagData(store);
        break;
      case "feeding-stages":
        await manageFeedingStages(store);
        break;
      default:
        console.log("\nGoodbye!\n");
        process.exit(0);
    }
  }
}

main().catch((err: Error) => {
  console.error("\nError: " + err.message);
  console.error(
    "If this persists, please report it at: https://github.com/DanArpoika/chest/issues\n"
  );
  process.exit(1);
});
