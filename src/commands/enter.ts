import { select, input, number, confirm } from "@inquirer/prompts";
import { format, parseISO, isValid } from "date-fns";
import { v4 as uuidv4 } from "uuid";
import type { Store, PreFilledEntry } from "../types.js";
import { saveStore } from "../store.js";
import {
  FMT,
  getDefaultExpressedDate,
  buildDateChoices,
} from "../utils/date.js";
import { cancellable, wasCancelled } from "../utils/flow.js";

export async function enterData(
  store: Store,
  preFilled: PreFilledEntry = {}
): Promise<void> {
  console.log("\nNew Entry\n");

  const defaultExpressed = getDefaultExpressedDate(store.entries);
  const dateChoices = buildDateChoices(defaultExpressed);

  let expressedDate =
    preFilled.expressedDate ??
    (await cancellable(() =>
      select({
        message: "Expressed Date (ctrl+C to cancel):",
        choices: [
          { name: "Manual Entry", value: "Manual Entry" },
          ...dateChoices,
        ],
        default: format(defaultExpressed, FMT),
      })
    ));

  if (wasCancelled(expressedDate)) return;

  if (expressedDate === "Manual Entry") {
    const manualDate = await cancellable(() =>
      input({
        message: "Enter Expressed Date (ctrl+c to cancel):",
        validate: (v) =>
          isValid(parseISO(v)) ? true : "Enter a valid date (YYYY-MM-DD)",
      })
    );

    if (wasCancelled(manualDate)) return;

    expressedDate = manualDate;
  }

  const freezeDateRaw =
    preFilled.freezeDateRaw ??
    (await cancellable(() =>
      input({
        message: `Freeze Date (ctrl+c to cancel) [default: ${format(new Date(), FMT)}]:`,
        default: format(new Date(), FMT),
        validate: (v) =>
          isValid(parseISO(v)) ? true : "Enter a valid date (YYYY-MM-DD)",
      })
    ));

  if (wasCancelled(freezeDateRaw)) return;

  const freezeDate = freezeDateRaw;

  const amountOz = await cancellable(() =>
    number({
      message: "Amount (oz) (ctrl+c to cancel):",
      step: 0.01,
      validate: (v) =>
        v !== undefined && v > 0 ? true : "Must be greater than 0",
    })
  );

  if (wasCancelled(amountOz)) return;

  if (amountOz === undefined) {
    console.log("Cancelled.");

    return;
  }

  const bagIdentifier =
    preFilled.bagIdentifier ??
    (await cancellable(() =>
      input({
        message: "Bag Identifier (ctrl+c to cancel):",
        validate: (v) => (v.trim() ? true : "Required"),
      })
    ));

  if (wasCancelled(bagIdentifier)) return;

  const quantity = await cancellable(() =>
    number({
      message: "Quantity (ctrl+c to cancel):",
      default: 1,
      validate: (v) =>
        v !== undefined && Number.isInteger(v) && v > 0
          ? true
          : "Must be a positive integer",
    })
  );

  if (wasCancelled(quantity)) return;

  if (quantity === undefined) {
    console.log("Cancelled.");

    return;
  }

  const confirmed = await cancellable(() =>
    confirm({
      message: `Add ${quantity} bag(s) - ${amountOz} oz, expressed ${expressedDate}, frozen ${freezeDate}, ID "${bagIdentifier}"?`,
      default: true,
    })
  );

  if (wasCancelled(confirmed)) return;

  if (!confirmed) {
    console.log("Cancelled.");

    return;
  }

  for (let i = 0; i < quantity; i++) {
    store.entries.push({
      id: uuidv4(),
      bagIdentifier,
      expressedDate,
      freezeDate,
      amountOz,
      used: false,
      usedDate: null,
    });
  }

  saveStore(store);
  console.log(`\nAdded ${quantity} entr${quantity === 1 ? "y" : "ies"}.\n`);

  const addMore = await cancellable(() =>
    confirm({
      message: "Add another entry with this bag identifier and dates?",
      default: true,
    })
  );

  if (wasCancelled(addMore)) return;

  if (addMore) {
    await enterData(store, {
      expressedDate,
      freezeDateRaw,
      bagIdentifier,
    });
  }
}
