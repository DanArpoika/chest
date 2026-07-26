import { input, select, Separator } from "@inquirer/prompts";
import type { FeedingStage, Store } from "../types.js";
import { saveStore } from "../store.js";
import { cancellable, wasCancelled, printHeader } from "../utils/flow.js";
import { format } from "date-fns";
import { FMT } from "../utils/date.js";

const helpText =
  "Feeding stages are used to track the baby's daily milk consumption and help plan for weaning. You can set different feeding stages with specific start dates and daily consumption amounts.";

export async function manageFeedingStages(store: Store): Promise<void> {
  printHeader(store);

  const feedingStages = store.feedingStages || [];

  console.log(helpText);
  console.log("");

  const action = await cancellable(() =>
    select(
      {
        message: !feedingStages.length
          ? "No feeding stages found. Please add a feeding stage first. (use ctrl+C to cancel)"
          : "Select a feeding stage (use ctrl+C to cancel):",
        choices: [
          ...feedingStages.map((stage, index) => {
            return {
              name: `${format(stage.startDate, FMT)} (${stage.dailyConsumption} oz/day)${stage.description ? ` - ${stage.description.substring(0, 100)}` : " - No description"}`,
              value: `select-${index}`,
            };
          }),
          new Separator(),
          { name: "Add New Feeding Stage", value: "add" },
          { name: "Return to menu", value: "exit" },
        ],
      },
      {
        clearPromptOnDone: true,
      }
    )
  );

  switch (action) {
    case "add":
      await addFeedingStage(store);
      await manageFeedingStages(store);
      break;
    case "exit":
      return;
    default:
      if (typeof action === "string" && action.startsWith("select-")) {
        const index = parseInt(action.split("-")[1], 10);

        await handleFeedingStageAction(store, index);
        await manageFeedingStages(store);
      }
      break;
  }
}

async function handleFeedingStageAction(
  store: Store,
  index: number
): Promise<void> {
  const stage = store.feedingStages[index];

  const action = await cancellable(() =>
    select(
      {
        message: `${format(stage.startDate, FMT)} (${stage.dailyConsumption} oz/day) - What would you like to do?`,
        choices: [
          { name: "Edit", value: "edit" },
          { name: "Delete", value: "delete" },
          new Separator(),
          { name: "Back", value: "back" },
        ],
      },
      {
        clearPromptOnDone: true,
      }
    )
  );

  switch (action) {
    case "edit":
      await editFeedingStage(store, index);
      break;
    case "delete":
      await deleteFeedingStage(store, index);
      break;
    case "back":
    default:
      break;
  }
}

async function triggerFeedingStageForm(
  stage?: FeedingStage
): Promise<FeedingStage | null> {
  // form order: startDate, dailyConsumption, description

  const startDate = await cancellable(() =>
    input({
      message: "Enter the start date for the feeding stage (ctrl+c to cancel):",
      default: stage ? format(stage.startDate, FMT) : format(new Date(), FMT),
      validate: (v) => {
        const date = new Date(v);

        if (isNaN(date.getTime())) {
          return "Invalid date format. Please use YYYY-MM-DD.";
        }

        return true;
      },
    })
  );

  if (wasCancelled(startDate)) return null;

  const dailyConsumption = await cancellable(() =>
    input({
      message: "Enter the daily consumption in oz (ctrl+c to cancel):",
      default: stage ? String(stage.dailyConsumption) : undefined,
      validate: (v) => {
        const num = parseFloat(v);

        if (isNaN(num) || num <= 0) {
          return "Please enter a valid positive number.";
        }

        return true;
      },
    })
  );

  if (wasCancelled(dailyConsumption)) return null;

  const description = await cancellable(() =>
    input({
      message:
        "Enter a description for this feeding stage or leave blank (optional, ctrl+c to cancel):",
      default: stage ? stage.description || "" : "",
    })
  );

  if (wasCancelled(description)) return null;

  return {
    startDate: new Date(startDate + "T00:00:00"),
    dailyConsumption: parseFloat(dailyConsumption),
    description: description || undefined,
  };
}

async function addFeedingStage(store: Store) {
  const newStage = await triggerFeedingStageForm();

  if (!newStage) return;

  // add the new feeding stage to the store
  if (!store.feedingStages) {
    store.feedingStages = [];
  }

  store.feedingStages.push(newStage);

  saveStore(store);
}

async function editFeedingStage(store: Store, index: number) {
  const stage = store.feedingStages[index];

  const updatedStage = await triggerFeedingStageForm(stage);

  if (!updatedStage) return;

  // update the feeding stage in the store
  store.feedingStages[index] = updatedStage;

  saveStore(store);
}

async function deleteFeedingStage(store: Store, index: number) {
  const stage = store.feedingStages[index];

  const confirm = await cancellable(() =>
    select(
      {
        message: `Are you sure you want to delete the feeding stage starting on ${format(stage.startDate, FMT)}?`,
        choices: [
          { name: "No, keep it", value: false },
          { name: "Yes, delete it", value: true },
        ],
      },
      {
        clearPromptOnDone: true,
      }
    )
  );

  if (!confirm) return;

  store.feedingStages.splice(index, 1);
  saveStore(store);
}
