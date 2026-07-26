import { describe, it, expect } from "vitest";
import { calculateSupplyDuration } from "./supply.js";
import type { FeedingStage } from "../types.js";

describe("calculateSupplyDuration", () => {
  const today = new Date("2024-01-15");

  it("returns null when no feeding stages", () => {
    const result = calculateSupplyDuration(100, [], today);

    expect(result).toBeNull();
  });

  it("calculates correctly for a single stage", () => {
    const stages: FeedingStage[] = [
      { startDate: new Date("2024-01-01"), dailyConsumption: 20 },
    ];

    const result = calculateSupplyDuration(100, stages, today);

    expect(result).not.toBeNull();
    expect(result!.remainingDays).toBe(5); // 100 / 20 = 5 days
    expect(result!.supplyUntilDate).toEqual(new Date("2024-01-20"));
  });

  it("calculates correctly for multiple stages", () => {
    const stages: FeedingStage[] = [
      { startDate: new Date("2024-01-01"), dailyConsumption: 10 },
      { startDate: new Date("2024-01-20"), dailyConsumption: 20 },
    ];

    const result = calculateSupplyDuration(150, stages, today);

    expect(result).not.toBeNull();
    // 5 days until Jan 20, 10oz/day = 50oz consumed
    // remaining 100oz at 20oz/day = 5 more days
    expect(result!.remainingDays).toBe(10);
    expect(result!.supplyUntilDate).toEqual(new Date("2024-01-25"));
  });

  it("returns null when all stages are in the future", () => {
    const stages: FeedingStage[] = [
      { startDate: new Date("2024-01-20"), dailyConsumption: 25 },
    ];

    const result = calculateSupplyDuration(100, stages, today);

    // Initial stage hasn't started yet, so supply duration can't be
    // calculated (we don't allow it anyway)
    expect(result).toBeNull();
  });

  it("handles supply running out mid-stage", () => {
    const stages: FeedingStage[] = [
      { startDate: new Date("2024-01-01"), dailyConsumption: 30 },
      { startDate: new Date("2024-01-25"), dailyConsumption: 20 },
    ];

    // Supply of 150oz at 30oz/day = 5 days, ends before next stage
    const result = calculateSupplyDuration(150, stages, today);

    expect(result).not.toBeNull();
    expect(result!.remainingDays).toBe(5);
    expect(result!.supplyUntilDate).toEqual(new Date("2024-01-20"));
  });

  it("handles supply running out exactly at stage transition", () => {
    const stages: FeedingStage[] = [
      { startDate: new Date("2024-01-01"), dailyConsumption: 20 },
      { startDate: new Date("2024-01-20"), dailyConsumption: 30 },
    ];

    // 5 days until Jan 20 at 20oz/day = exactly 100oz consumed
    const result = calculateSupplyDuration(100, stages, today);

    expect(result).not.toBeNull();
    expect(result!.remainingDays).toBe(5);
    expect(result!.supplyUntilDate).toEqual(new Date("2024-01-20"));
  });

  it("skips past stages when multiple have already started", () => {
    const stages: FeedingStage[] = [
      { startDate: new Date("2024-01-01"), dailyConsumption: 10 },
      { startDate: new Date("2024-01-10"), dailyConsumption: 20 },
      { startDate: new Date("2024-01-20"), dailyConsumption: 30 },
    ];

    // Both first and second stages are in the past, so start from second
    // 5 days until Jan 20 at 20oz/day = 100oz
    // Then 50oz remaining at 30oz/day = 1 day
    const result = calculateSupplyDuration(150, stages, today);

    expect(result).not.toBeNull();
    expect(result!.remainingDays).toBe(6);
    expect(result!.supplyUntilDate).toEqual(new Date("2024-01-21"));
  });
});
