import { describe, expect, it } from "vitest";
import { lookup } from "../src/registry.js";
import { krs } from "./fixtures.js";
import { fakeFetch, NOW } from "./helpers.js";

const API = "https://api-krs.ms.gov.pl/api/krs/OdpisAktualny/0000123456?rejestr=P";
const opening = { otwarcieLikwidacji: "Example liquidation resolution" };
const bankruptcy = {
  informacjaOOgloszeniuUpadlosci: { organWydajacy: "Example court", data: "01.02.2025", sygnatura: "EXAMPLE/1" },
  opisZakonczeniaProcesuUpadlosci: {},
};

const cases: [string, unknown, string][] = [
  ["no proceedings", {}, "active"],
  ["absent section", undefined, "active"],
  ["empty arrays", { likwidacja: [], postepowanieUpadlosciowe: [] }, "active"],
  ["empty records", { likwidacja: [{}], postepowanieUpadlosciowe: [{}] }, "active"],
  ["null fields", { likwidacja: null, postepowanieUpadlosciowe: null }, "active"],
  ["liquidation opening", { likwidacja: [opening] }, "in-liquidation"],
  ["ended liquidation", { likwidacja: [{ ...opening, zakonczenieLikwidacji: "Example cancellation resolution" }] }, "active"],
  ["ended and open liquidations", { likwidacja: [
    { ...opening, zakonczenieLikwidacji: "Example cancellation resolution" },
    opening,
  ] }, "in-liquidation"],
  ["blank liquidation ending", { likwidacja: [{ ...opening, zakonczenieLikwidacji: " " }] }, "in-liquidation"],
  ["ongoing bankruptcy", { postepowanieUpadlosciowe: [bankruptcy] }, "in-liquidation"],
  ["bankruptcy without closing field", { postepowanieUpadlosciowe: [
    { informacjaOOgloszeniuUpadlosci: bankruptcy.informacjaOOgloszeniuUpadlosci },
  ] }, "in-liquidation"],
  ["completed bankruptcy", { postepowanieUpadlosciowe: [
    { ...bankruptcy, opisZakonczeniaProcesuUpadlosci: { dataZakonczeniaPostepowania: "01.05.2026" } },
  ] }, "active"],
  ["completed bankruptcy with description", { postepowanieUpadlosciowe: [
    { ...bankruptcy, opisZakonczeniaProcesuUpadlosci: { opisSposobuZakonczeniaPostepowania: "Completed" } },
  ] }, "active"],
  ["ongoing case among completed cases", { postepowanieUpadlosciowe: [
    { ...bankruptcy, opisZakonczeniaProcesuUpadlosci: { dataZakonczeniaPostepowania: "01.05.2026" } },
    bankruptcy,
  ] }, "in-liquidation"],
  ["unrelated field", { wzmiankaOUpadlosci: "Example" }, "active"],
  ["empty opening text", { likwidacja: [{ otwarcieLikwidacji: " " }] }, "active"],
  ["other section only", { rozwiazanieUniewaznienie: { okreslenieOkolicznosci: "Example" } }, "active"],
];

describe("Polish KRS section 6 status", () => {
  it.each(cases)("%s", async (_label, dzial6, expected) => {
    const fixture = { odpis: { ...krs.odpis, dane: { ...krs.odpis.dane, dzial6 } } };
    const company = await lookup("PL", "123456", { fetch: fakeFetch({ [API]: { body: fixture } }), now: NOW });
    expect(company?.status).toBe(expected);
  });

  it("keeps struck-off status ahead of proceedings", async () => {
    const fixture = {
      odpis: {
        ...krs.odpis,
        naglowekA: { ...krs.odpis.naglowekA, dataWykresleniaZRejestruPrzedsiebiorcow: "01.01.2026" },
        dane: { ...krs.odpis.dane, dzial6: { likwidacja: [opening], postepowanieUpadlosciowe: [bankruptcy] } },
      },
    };
    const company = await lookup("PL", "123456", { fetch: fakeFetch({ [API]: { body: fixture } }), now: NOW });
    expect(company?.status).toBe("inactive");
  });
});
