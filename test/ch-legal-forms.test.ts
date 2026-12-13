import { describe, expect, it } from "vitest";
import { parseUidResponse } from "../src/adapters/ch.js";
import { uidSwitzerland } from "./fixtures.js";
import { NOW } from "./helpers.js";

// eCH-0097 v5.0, section 3.7, matches the adapter's /5 namespace.
const cases: [string, string][] = [
  ["01", "Private-law forms used in the commercial register"],
  ["02", "Public-law forms not used in the commercial register"],
  ["03", "Other forms not used in the commercial register"],
  ["04", "Foreign enterprises"],
  ["0111", "Registered branch of a foreign enterprise"],
  ["0113", "Special legal form"],
  ["0114", "Limited partnership for collective investment"],
  ["0115", "Investment company with variable capital (SICAV)"],
  ["0116", "Investment company with fixed capital (SICAF)"],
  ["0117", "Public-law institution"],
  ["0118", "Non-commercial power of attorney"],
  ["0119", "Head of an undivided ownership community (Chef d’indivision)"],
  ["0151", "Registered Swiss branch"],
  ["0220", "Federal administration"],
  ["0221", "Cantonal administration"],
  ["0222", "District administration"],
  ["0223", "Municipal administration"],
  ["0224", "Public-law corporation (administration)"],
  ["0230", "Federal enterprise"],
  ["0231", "Cantonal enterprise"],
  ["0232", "District enterprise"],
  ["0233", "Municipal enterprise"],
  ["0234", "Public-law corporation (enterprise)"],
  ["0302", "Simple partnership"],
  ["0312", "Unregistered branch of a foreign enterprise"],
  ["0327", "Foreign public enterprise"],
  ["0328", "Foreign public administration"],
  ["0329", "International organization"],
  ["0355", "Other cooperatives"],
  ["0361", "Trust"],
  ["0362", "Fund"],
  ["0441", "Foreign enterprise"],
];

describe("Swiss legal forms (eCH-0097 v5.0)", () => {
  it.each(cases)("maps code %s", (code, expected) => {
    const xml = uidSwitzerland.replace(">0106</legalForm>", `>${code}</legalForm>`);
    expect(parseUidResponse(xml, "123456788", NOW)?.legalForm).toBe(expected);
  });

  it("preserves an existing label", () => {
    expect(parseUidResponse(uidSwitzerland, "123456788", NOW)?.legalForm).toBe("Company limited by shares (AG / SA)");
  });

  it("keeps unknown codes visible rather than guessing", () => {
    const xml = uidSwitzerland.replace(">0106</legalForm>", ">9999</legalForm>");
    expect(parseUidResponse(xml, "123456788", NOW)?.legalForm).toBe("eCH-0097 code 9999");
  });

  it("omits legal form when absent", () => {
    const xml = uidSwitzerland.replace(/<legalForm[^>]*>0106<\/legalForm>/, "");
    expect(parseUidResponse(xml, "123456788", NOW)?.legalForm).toBeUndefined();
  });
});
