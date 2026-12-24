import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, createElement } from "react";
import { createRoot, Root } from "react-dom/client";

const createGroup = vi.fn();
const updateGroup = vi.fn();
vi.mock("@/lib/api/group", () => ({
  createGroup: (...a: unknown[]) => createGroup(...a),
  updateGroup: (...a: unknown[]) => updateGroup(...a),
}));

const { Sheet, SheetContent } = await import("@/components/ui/sheet");
const { default: CircleForm } = await import("./CircleForm");

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT =
  true;

const onSaved = vi.fn();
let container: HTMLDivElement;
let root: Root;

const render = async (circle?: Parameters<typeof CircleForm>[0]["circle"]) => {
  await act(async () => {
    root.render(
      createElement(
        Sheet,
        { open: true },
        createElement(
          SheetContent,
          null,
          createElement(CircleForm, { circle, onSaved, onCancel: vi.fn() }),
        ),
      ),
    );
  });
};

const setField = (el: HTMLInputElement | HTMLTextAreaElement, value: string) =>
  act(async () => {
    const proto = Object.getPrototypeOf(el);
    Object.getOwnPropertyDescriptor(proto, "value")!.set!.call(el, value);
    el.dispatchEvent(new Event("input", { bubbles: true }));
  });
const nameInput = () =>
  document.querySelector<HTMLInputElement>('input[placeholder^="e.g."]')!;
const descInput = () => document.querySelector<HTMLTextAreaElement>("textarea")!;
const button = (label: string) =>
  [...document.querySelectorAll<HTMLButtonElement>("button")].find(
    (b) => b.textContent?.trim() === label || b.getAttribute("aria-label") === label,
  )!;
const click = (el: HTMLElement) =>
  act(async () => {
    el.click();
  });

beforeEach(() => {
  createGroup.mockReset().mockResolvedValue({ id: 5, name: "Family" });
  updateGroup.mockReset().mockResolvedValue({ id: 3, name: "Readers" });
  onSaved.mockReset();
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

describe("CircleForm", () => {
  it("asks for a name and a description before creating", async () => {
    await render();
    await click(button("Create Circle"));
    expect(document.body.textContent).toContain("Please add a circle name");
    await setField(nameInput(), "Family");
    await click(button("Create Circle"));
    expect(document.body.textContent).toContain("Please add a circle description");
    expect(createGroup).not.toHaveBeenCalled();
  });

  it("creates a circle with the picked emoji", async () => {
    await render();
    await setField(nameInput(), "  Family ");
    await setField(descInput(), "Us");
    await click(button("Use 👪"));
    await click(button("Create Circle"));
    expect(createGroup).toHaveBeenCalledWith({
      name: "Family",
      description: "Us",
      emoji: "👪",
    });
    expect(onSaved).toHaveBeenCalledWith({ id: 5, name: "Family" });
  });

  it("edits a circle, and clearing the emoji sends it empty", async () => {
    await render({
      id: 3,
      name: "Book club",
      emoji: "👪",
      description: "Reading",
    });
    expect(nameInput().value).toBe("Book club");
    await setField(nameInput(), "Readers");
    await click(button("Use 👪")); // tapping the picked emoji clears it
    await click(button("Save"));
    expect(updateGroup).toHaveBeenCalledWith(3, {
      name: "Readers",
      description: "Reading",
      emoji: "",
    });
    expect(onSaved).toHaveBeenCalled();
  });
});
