import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, createElement } from "react";
import { createRoot, Root } from "react-dom/client";
import AddTitlePrompt from "./addTitlePrompt";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT =
  true;

let container: HTMLDivElement;
let root: Root;
const onOpenChange = vi.fn();

const render = async (open = true) => {
  await act(async () => {
    root.render(createElement(AddTitlePrompt, { open, onOpenChange }));
  });
};

// The dialog renders in a portal, so look across the whole document.
const button = (text: string) =>
  [...document.querySelectorAll<HTMLButtonElement>("button")].find(
    (b) => b.textContent?.trim() === text,
  );

beforeEach(() => {
  onOpenChange.mockReset();
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

describe("AddTitlePrompt", () => {
  it("renders nothing while closed", async () => {
    await render(false);
    expect(document.querySelector('[role="dialog"]')).toBeNull();
  });

  it("shows a gentle reminder to add a title, with no input", async () => {
    await render();
    const dialog = document.querySelector('[role="dialog"]')!;
    expect(dialog.textContent).toContain("Every story deserves a name");
    expect(dialog.textContent).toContain(
      "Give them a beautiful title that’s easy to remember and delightful to share.",
    );
    expect(dialog.textContent).not.toContain("just a word or two");
    expect(dialog.textContent).not.toContain("already beautiful");
    expect(dialog.querySelector("input")).toBeNull();
  });

  it("Add a title closes it", async () => {
    await render();
    await act(async () => {
      button("Add a title")!.click();
    });
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});
