import { describe, expect, it } from "vitest";
import { APP_VERSION_CODE, APP_VERSION_NAME, formatAppVersionLabel } from "./app-version";

describe("app-version", () => {
  it("exposes official 2.0.0 / code 2", () => {
    expect(APP_VERSION_NAME).toBe("2.0.0");
    expect(APP_VERSION_CODE).toBe(2);
    expect(formatAppVersionLabel()).toBe("2.0.0 (2)");
  });
});