import { describe, expect, it } from "vitest";
import { HASH, pageOf, type Page } from "../src/ui/route";

describe("addresses", () => {
  it("finds every page again from its address", () => {
    for (const page of Object.keys(HASH) as Page[])
      expect(pageOf(`#${HASH[page]}`)).toBe(page);
  });

  it("starts with the naive search and ignores other anchors", () => {
    expect(pageOf("")).toBe("naive");
    expect(pageOf("#main")).toBeNull();
  });
});
