import { act, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import PreferencesPage from "./PreferencesPage";

vi.mock("@/components/Navbar", () => ({ default: () => null }));
vi.mock("@/components/Footer", () => ({ default: () => null }));
vi.mock("framer-motion", () => ({
  motion: new Proxy(
    {},
    {
      get:
        (_target, tag: string) =>
        ({ children, ...props }: { children?: ReactNode } & Record<string, unknown>) => {
          const { initial: _i, animate: _a, whileTap: _w, ...rest } = props;
          const Tag = tag as keyof JSX.IntrinsicElements;
          return <Tag {...(rest as object)}>{children}</Tag>;
        },
    },
  ),
}));

describe("PreferencesPage", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
  });

  it("shows an empty state and no claim-style toggles", () => {
    act(() =>
      root.render(
        <MemoryRouter>
          <PreferencesPage />
        </MemoryRouter>,
      ),
    );

    const text = container.textContent ?? "";
    expect(text).toContain("Updated soon");
    expect(text).not.toContain("Save Preferences");
    for (const claim of [
      "High Protein",
      "Low Sugar",
      "Gluten Free",
      "Keto Friendly",
      "No Preservatives",
      "Organic",
      "Diabetic Friendly",
    ]) {
      expect(text).not.toContain(claim);
    }
  });
});
