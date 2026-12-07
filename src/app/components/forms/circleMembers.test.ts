import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, createElement } from "react";
import { createRoot, Root } from "react-dom/client";

const addGroupMembers = vi.fn<(id: number, ids: number[]) => Promise<void>>();
vi.mock("@/lib/api/group", () => ({
  addGroupMembers: (id: number, ids: number[]) => addGroupMembers(id, ids),
}));
const followers = [
  { id: 11, username: "bo", profileName: "Bo" },
  { id: 12, username: "cy", profileName: "Cy" },
];
vi.mock("@/lib/api/profile", () => ({
  fetchUserFollowers: async () => followers,
  fetchReferrer: async () => null,
}));
vi.mock("@/lib/api/auth", () => ({ getCurrentUserId: () => 7 }));
vi.mock("next/image", () => ({
  default: ({ src, alt }: { src: string; alt: string }) =>
    createElement("img", { src, alt }),
}));
vi.mock("sonner", () => ({ toast: { success: vi.fn() } }));

const { Sheet, SheetContent } = await import("@/components/ui/sheet");
const { default: CircleMembers } = await import("./circleMembers");

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT =
  true;

const group = { id: 3, name: "Book club" };
const onDone = vi.fn();
let container: HTMLDivElement;
let root: Root;

const render = async (
  props: Partial<Parameters<typeof CircleMembers>[0]> = {},
) => {
  await act(async () => {
    root.render(
      createElement(
        Sheet,
        { open: true },
        createElement(
          SheetContent,
          null,
          createElement(CircleMembers, {
            group,
            onDone,
            onCancel: vi.fn(),
            ...props,
          }),
        ),
      ),
    );
  });
};

const person = (name: string) =>
  [...document.querySelectorAll<HTMLButtonElement>('[role="checkbox"]')].find(
    (b) => b.textContent?.startsWith(name),
  )!;
const click = (el: HTMLElement) =>
  act(async () => {
    el.click();
  });
const done = () =>
  [...document.querySelectorAll<HTMLButtonElement>("button")].find(
    (b) => b.textContent === "Done",
  )!;

beforeEach(() => {
  addGroupMembers.mockReset().mockResolvedValue();
  onDone.mockReset();
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

describe("CircleMembers", () => {
  it("a new circle starts empty and finishing with nobody saves nothing", async () => {
    await render();
    expect(person("Bo").getAttribute("aria-checked")).toBe("false");
    await click(done());
    expect(addGroupMembers).not.toHaveBeenCalled();
    expect(onDone).toHaveBeenCalled();
  });

  it("editing starts with the current members ticked, including one who doesn't follow you", async () => {
    await render({
      initialMembers: [
        { id: 11, username: "bo", profileName: "Bo" },
        { id: 40, username: "dee", profileName: "Dee" },
      ],
    });
    expect(person("Bo").getAttribute("aria-checked")).toBe("true");
    expect(person("Dee").getAttribute("aria-checked")).toBe("true");
    expect(person("Cy").getAttribute("aria-checked")).toBe("false");
  });

  it("editing without changes saves nothing", async () => {
    await render({ initialMembers: [{ id: 11, username: "bo" }] });
    await click(done());
    expect(addGroupMembers).not.toHaveBeenCalled();
    expect(onDone).toHaveBeenCalled();
  });

  it("saves the new member list, removals included, even when it's empty", async () => {
    await render({ initialMembers: [{ id: 11, username: "bo", profileName: "Bo" }] });
    await click(person("Cy"));
    await click(done());
    expect(addGroupMembers).toHaveBeenLastCalledWith(3, [11, 12]);

    addGroupMembers.mockClear();
    act(() => root.unmount());
    root = createRoot(container);
    await render({ initialMembers: [{ id: 11, username: "bo", profileName: "Bo" }] });
    await click(person("Bo"));
    await click(done());
    expect(addGroupMembers).toHaveBeenCalledWith(3, []);
  });
});
