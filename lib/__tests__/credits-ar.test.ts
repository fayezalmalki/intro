import { describe, expect, it } from "vitest";
import { creditsAr } from "../app-copy";

describe("Arabic credit counts", () => {
  it("agrees in number", () => {
    expect([1, 2, 5, 10, 11, 100].map(creditsAr)).toEqual(["رصيد واحد", "رصيدان", "5 أرصدة", "10 أرصدة", "11 رصيد", "100 رصيد"]);
  });
});
