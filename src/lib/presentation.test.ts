import { describe, expect, it } from "vitest";
import { formatFutureAvailability, formatPropertyDate } from "@/lib/presentation";

describe("property date presentation", () => {
  const now = new Date("2026-12-28T10:00:00Z");

  it("only returns availability when the date is in the future", () => {
    expect(formatFutureAvailability("2026-12-28", "en", now)).toBeNull();
    expect(formatFutureAvailability("2027-01-10", "en", now)).toContain("Jan");
  });

  it("formats dates for people instead of returning an ISO date", () => {
    expect(formatPropertyDate("2027-01-10", "en")).toContain("Jan");
    expect(formatPropertyDate("2027-01-10", "en")).not.toBe("2027-01-10");
  });
});
