import { describe, it, expect } from "vitest"
import { formatDisplayDate, getDisplayYear, parseFamigliaDate } from "./date"

describe("family date helpers", () => {
  it("formats date-only strings without timezone shifts", () => {
    expect(formatDisplayDate("1948-03-12")).toBe("12/03/1948")
    expect(getDisplayYear("2000-01-01")).toBe(2000)
  })

  it("treats UTC midnight as a calendar date", () => {
    expect(formatDisplayDate("2010-04-09T00:00:00.000Z")).toBe("09/04/2010")
    expect(formatDisplayDate("1974-05-01T00:00:00Z")).toBe("01/05/1974")
  })

  it("keeps local time for timestamps with an explicit time", () => {
    const localMidnight = new Date(1948, 2, 12).toISOString()
    expect(formatDisplayDate(localMidnight)).toBe("12/03/1948")
  })

  it("returns empty values for invalid input", () => {
    expect(formatDisplayDate(undefined)).toBe("")
    expect(formatDisplayDate("not-a-date")).toBe("")
    expect(parseFamigliaDate("")).toBeNull()
    expect(getDisplayYear(null)).toBeNull()
  })
})
