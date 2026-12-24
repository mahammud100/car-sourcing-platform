import { describe, expect, it } from "vitest";
import { safeHttpUrl } from "./safe-url";

describe("safeHttpUrl", () => {
  it("keeps http and https listing links", () => {
    expect(safeHttpUrl("https://example.invalid/copart/1")).toBe("https://example.invalid/copart/1");
    expect(safeHttpUrl(" http://example.invalid/lot ")).toBe("http://example.invalid/lot");
  });

  it("rejects unsafe or incomplete values", () => {
    expect(safeHttpUrl("javascript:alert(1)")).toBeNull();
    expect(safeHttpUrl("data:text/html,hi")).toBeNull();
    expect(safeHttpUrl("/desk")).toBeNull();
    expect(safeHttpUrl("not a url")).toBeNull();
  });
});
