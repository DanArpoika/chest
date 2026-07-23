import { input, select, Separator } from "@inquirer/prompts";
import type { Store } from "../types.js";
import { saveStore } from "../store.js";
import { cancellable, wasCancelled, printHeader } from "../utils/flow.js";
import { format } from "date-fns";
import { FMT } from "../utils/date.js";

const helpText =
  "Feeding stages are used to track the baby's daily milk consumption and help plan for weaning. You can set different feeding stages with specific start dates and daily consumption amounts.";

export async function manageFeedingStages(store: Store): Promise<void> {
  const feedingStages = store.feedingStages || [];

  console.log(helpText);
  console.log("");

  const action = await cancellable(() =>
    select({
      message: !feedingStages.length
        ? "No feeding stages found. Please add a feeding stage first. (use ctrl+C to cancel)"
        : "Select a feeding stage to edit (use ctrl+C to cancel):",
      choices: [
        ...feedingStages.map((stage, index) => {
          return {
            name: `${format(stage.startDate, FMT)} (${stage.dailyConsumption} oz/day)${stage.description ? ` - ${stage.description.substring(0, 100)}` : " - No description"}`,
            value: `edit-${index}`,
          };
        }),
        new Separator(),
        { name: "Add New Feeding Stage", value: "add" },
        { name: "Return to menu", value: "exit" },
      ],
    })
  );

  console.clear();
  printHeader(store);

  switch (action) {
    case "add":
      await addFeedingStage(store);
      break;
    case "exit":
      return;
    default:
      break;
  }
}

async function addFeedingStage(store: Store) {
  // form order: startDate, dailyConsumption, description

  const startDate = await cancellable(() =>
    input({
      message: "Enter the start date for the feeding stage (ctrl+c to cancel):",
      default: format(new Date(), FMT),
      validate: (v) => {
        const date = new Date(v);

        if (isNaN(date.getTime())) {
          return "Invalid date format. Please use YYYY-MM-DD.";
        }

        return true;
      },
    })
  );

  if (wasCancelled(startDate)) return;

  const dailyConsumption = await cancellable(() =>
    input({
      message: "Enter the daily consumption in oz (ctrl+c to cancel):",
      validate: (v) => {
        const num = parseFloat(v);

        if (isNaN(num) || num <= 0) {
          return "Please enter a valid positive number.";
        }

        return true;
      },
    })
  );

  if (wasCancelled(dailyConsumption)) return;

  const description = await cancellable(() =>
    input({
      message:
        "Enter a description for this feeding stage or leave blank (optional, ctrl+c to cancel):",
    })
  );

  if (wasCancelled(description)) return;

  // add the new feeding stage to the store
  if (!store.feedingStages) {
    store.feedingStages = [];
  }

  store.feedingStages.push({
    startDate: new Date(startDate),
    dailyConsumption: parseFloat(dailyConsumption),
    description: description || undefined,
  });

  saveStore(store);
  console.log("Feeding stage added successfully.");
}
