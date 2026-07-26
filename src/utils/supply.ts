import type { FeedingStage } from "../types.js";

const ONE_DAY_MS = 1000 * 60 * 60 * 24;

export interface SupplyCalculationResult {
  remainingDays: number;
  supplyUntilDate: Date;
}

export function calculateSupplyDuration(
  totalOz: number,
  feedingStages: FeedingStage[],
  today: Date = new Date()
): SupplyCalculationResult | null {
  if (feedingStages.length === 0) {
    return null;
  }

  const sortedStages = [...feedingStages].sort(
    (a, b) => a.startDate.getTime() - b.startDate.getTime()
  );

  // check if there's an active stage (at least one stage has started)
  const hasActiveStage = sortedStages.some((stage) => stage.startDate <= today);
  if (!hasActiveStage) {
    return null;
  }

  let remainingSupply = totalOz;
  let remainingDays = 0;

  for (const [stageIndex, stage] of sortedStages.entries()) {
    const nextStage = sortedStages[stageIndex + 1];

    // find the most recent started stage
    if (stage.startDate < today && nextStage && nextStage.startDate < today) {
      continue;
    }

    // on the last stage, use the remainder of the supply
    if (!nextStage) {
      remainingDays += Math.floor(remainingSupply / stage.dailyConsumption);
      break;
    }

    // calculate # of days between now and next stage
    const currentStageStart = stage.startDate < today ? today : stage.startDate;
    const daysUntilNextStage = Math.ceil(
      (nextStage.startDate.getTime() - currentStageStart.getTime()) / ONE_DAY_MS
    );

    // days left in this stage before next or running out of supply
    const currentStageRemainingDays = Math.min(
      daysUntilNextStage,
      Math.floor(remainingSupply / stage.dailyConsumption)
    );

    remainingDays += currentStageRemainingDays;
    remainingSupply -= currentStageRemainingDays * stage.dailyConsumption;

    // if supply ran out, stop
    if (remainingSupply <= 0) {
      break;
    }
  }

  const supplyUntilDate = new Date(
    today.getTime() + remainingDays * ONE_DAY_MS
  );

  return { remainingDays, supplyUntilDate };
}
