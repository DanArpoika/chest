import { format, addDays, parseISO, isValid } from "date-fns";
import type { Entry, DateChoice } from "../types.js";

const DISPLAY = "EEE, MMM d yyyy";

export const FMT = "yyyy-MM-dd";

// returns the day after latest expressed date, or today
export function getDefaultExpressedDate(entries: Entry[]): Date {
  const dates = entries
    .map((e) => parseISO(e.expressedDate))
    .filter(isValid)
    .sort((a, b) => b.getTime() - a.getTime());

  return dates.length ? addDays(dates[0], 1) : new Date();
}

// returns a list of date choices centered around the anchor date
// default is 4 since breast milk should be frozen within 4 days
export function buildDateChoices(anchor: Date, spreadDays = 4): DateChoice[] {
  const choices: DateChoice[] = [];

  for (let offset = -spreadDays; offset <= spreadDays; offset++) {
    const d = addDays(anchor, offset);
    const label = `${format(d, DISPLAY)}${offset === 0 ? " <- default" : ""}`;

    choices.push({ name: label, value: format(d, FMT) });
  }

  return choices;
}
