import { serializeDate, deserializeDate } from ".";
import { describe, it, expect } from "vitest";

describe("serializeDate", () => {
  it("serializes dates properly", () => {
    const date = new Date(2026, 0, 1);
    const serialized = serializeDate(date);
    expect(serialized).toBe("01/01/2026");
  });
});

describe("deserializeDate", () => {
  it("deserializes a serialized date", () => {
    const date = new Date(2026, 1, 1);
    const serialized = serializeDate(date);

    const deserialized = deserializeDate(serialized);
    expect(deserialized).toEqual(date);
  });
});
