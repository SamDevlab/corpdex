import { describe, expect, it } from "vitest";
import { isValidItVat } from "../src/validators.js";

// Constructed examples for arithmetic tests; no assertion of registry assignment.
const valid = ["01234560124","01234561122","01234562120","01234563128","01234564126","01234565123","01234566121","01234567129","01234568127","01234569125"];

describe("Italian partita IVA", () => {
  it.each(valid)("accepts checksum-valid %s", (id) => {
    expect(isValidItVat(id)).toBe(true);
  });

  it.each(valid)("rejects an altered check digit of %s", (id) => {
    expect(isValidItVat(id.slice(0, -1) + ((Number(id.at(-1)) + 1) % 10))).toBe(false);
  });

  it.each([
    "", "1234567890", "012345678901", "00000000000", "IT"+valid[0],
    " "+valid[0], valid[0]+"\n", valid[0]+" ", "０1234567890", "0123456789x",
  ])("rejects malformed %j", (id) => {
    expect(isValidItVat(id)).toBe(false);
  });
});
