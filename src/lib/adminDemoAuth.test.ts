import { describe, expect, it } from "vitest";
import { isDevAdminCredentials } from "./adminDemoAuth";

describe("development admin test credentials", () => {
  it("accepts the configured test login", () => {
    expect(isDevAdminCredentials("admin123@gmail.com", "admin@123")).toBe(true);
    expect(isDevAdminCredentials(" ADMIN123@gmail.com ", "admin@123")).toBe(true);
  });

  it("rejects incorrect email or password", () => {
    expect(isDevAdminCredentials("admin@gmail.com", "admin@123")).toBe(false);
    expect(isDevAdminCredentials("admin123@gmail.com", "wrong-password")).toBe(false);
  });
});
