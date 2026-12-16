import { describe, it, expect } from "vitest";
import { portfolioSections, findSection } from "../content/portfolio";
describe("portfolio content boundary", () => {
  it("resolves every interactive scene object and rejects unknown ids", () => {
    const ids = ["signal", "work", "kitchen", "books", "bunny", "contact"];
    expect(portfolioSections.map((s) => s.id).sort()).toEqual(ids.sort());
    for (const id of ids) expect(findSection(id)?.title).toBeTruthy();
    expect(findSection("missing")).toBeUndefined();
    expect(findSection(null)).toBeUndefined();
  });
});
