import { act, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import FeedbackHighlights from "./FeedbackHighlights";

vi.mock("@/components/motion/Reveal", () => ({
  default: ({ children }: { children: ReactNode }) => children,
}));

describe("FeedbackHighlights", () => {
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

  it("shows an empty state instead of placeholder reviews", () => {
    act(() => root.render(<FeedbackHighlights id="contact" />));

    const contactAnchor = container.querySelector("#contact");

    expect(contactAnchor?.tagName).toBe("SECTION");
    expect(container.textContent).toContain("Customer Reviews");
    expect(container.textContent).toContain("No reviews yet");
    expect(container.textContent).not.toContain("Sample");
    expect(container.querySelectorAll("article")).toHaveLength(0);
    expect(container.querySelector('[aria-label="Sample customer reviews"]')).toBeNull();
  });
});
