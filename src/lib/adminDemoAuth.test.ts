import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { isDevAdminAuthConfigured, isDevAdminCredentials } from "./adminDemoAuth";

describe("development admin test credentials", () => {
  beforeEach(() => {
    vi.stubEnv("DEV", true);
    vi.stubEnv("VITE_DEV_ADMIN_EMAIL", "demo-admin@example.test");
    vi.stubEnv("VITE_DEV_ADMIN_PASSWORD", "test-only-password");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("accepts the configured test login", () => {
    expect(isDevAdminCredentials("demo-admin@example.test", "test-only-password")).toBe(true);
    expect(isDevAdminCredentials(" DEMO-ADMIN@example.test ", "test-only-password")).toBe(true);
  });

  it("rejects incorrect email or password", () => {
    expect(isDevAdminCredentials("other@example.test", "test-only-password")).toBe(false);
    expect(isDevAdminCredentials("demo-admin@example.test", "wrong-password")).toBe(false);
  });

  it("disables local testing when credentials are not configured", () => {
    vi.stubEnv("VITE_DEV_ADMIN_EMAIL", "");
    vi.stubEnv("VITE_DEV_ADMIN_PASSWORD", "");

    expect(isDevAdminAuthConfigured()).toBe(false);
    expect(isDevAdminCredentials("demo-admin@example.test", "test-only-password")).toBe(false);
  });
});
