import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, createElement } from "react";
import { createRoot, Root } from "react-dom/client";
import type { Group, GroupDetail } from "@/types/group";

const ME = 7;
const WIFE = 9;

const fetchMyCircles = vi.fn<() => Promise<Group[]>>();
const fetchGroupDetail = vi.fn<(id: number) => Promise<GroupDetail>>();
vi.mock("@/lib/api/group", () => ({
  fetchMyCircles: () => fetchMyCircles(),
  fetchGroupDetail: (id: number) => fetchGroupDetail(id),
}));
vi.mock("@/lib/api/auth", () => ({ getCurrentUserId: () => ME }));

// The auth gate isn't under test: render the page directly.
vi.mock("@/components/auth/withAuth", () => ({
  default: <P,>(Component: P) => Component,
}));
vi.mock("next/link", () => ({
  default: ({ href, children, ...rest }: Record<string, unknown>) =>
    createElement("a", { href, ...rest }, children as React.ReactNode),
}));
vi.mock("motion/react", () => ({
  motion: { div: () => createElement("div") },
}));
// The sheets are tested on their own; here, just which one would open.
vi.mock("@/components/circles/CircleSheets", () => ({
  default: ({ state }: { state: { kind: string; circle?: Group } | null }) =>
    createElement("div", {
      "data-testid": "sheet",
      "data-kind": state?.kind ?? "",
      "data-circle": state?.circle?.id ?? "",
    }),
}));

const { default: CirclesPage } = await import("./page");

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT =
  true;

const person = (id: number, profileName: string) => ({
  id,
  username: profileName.toLowerCase(),
  profileName,
  profilePicture: null,
});

const myInner: Group = {
  id: 1,
  name: "Inner Circle",
  default: true,
  createdBy: ME,
  description: "Your private space",
};
const myBookClub: Group = {
  id: 3,
  name: "Book club",
  emoji: "📚",
  createdBy: ME,
  description: "Reading together",
};
// The client's case: his wife added him to her Inner Circle.
const wifesInner: Group = {
  id: 2,
  name: "Inner Circle",
  default: true,
  createdBy: WIFE,
  description: "Her private space",
};

const details: Record<number, GroupDetail> = {
  1: { ...myInner, creator: person(ME, "Me"), members: [] },
  2: {
    ...wifesInner,
    creator: person(WIFE, "Amy"),
    members: [{ id: 50, role: "member", user: person(ME, "Me") }],
  },
  3: {
    ...myBookClub,
    creator: person(ME, "Me"),
    members: [
      { id: 51, role: "member", user: person(11, "Bo") },
      { id: 52, role: "member", user: person(12, "Cy") },
    ],
  },
};

let container: HTMLDivElement;
let root: Root;

const text = () => container.textContent ?? "";
const tab = (label: string) =>
  [...container.querySelectorAll<HTMLButtonElement>('[role="tab"]')].find((b) =>
    b.textContent?.startsWith(label),
  )!;
const cards = () =>
  [...container.querySelectorAll('[role="tabpanel"] a[href^="/circles/"]')].map(
    (a) => a.getAttribute("href"),
  );
const button = (label: string) =>
  [...container.querySelectorAll<HTMLButtonElement>("button")].find(
    (b) =>
      b.textContent?.trim() === label || b.getAttribute("aria-label") === label,
  );
const sheet = () =>
  container.querySelector<HTMLElement>('[data-testid="sheet"]')!.dataset;
const click = (el: HTMLElement) =>
  act(async () => {
    el.click();
  });

const render = async () => {
  await act(async () => {
    root.render(createElement(CirclesPage as React.ComponentType));
  });
};

beforeEach(() => {
  window.history.replaceState(null, "", "/circles");
  fetchMyCircles.mockReset().mockResolvedValue([myInner, wifesInner, myBookClub]);
  fetchGroupDetail
    .mockReset()
    .mockImplementation(async (id) => details[id]);
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

describe("Circles page", () => {
  it("lists the circles you made under My circles, Inner Circle first", async () => {
    await render();
    expect(tab("My circles").getAttribute("aria-selected")).toBe("true");
    expect(cards()).toEqual(["/circles/1", "/circles/3"]);
    expect(text()).toContain("Default");
    expect(text()).toContain("2 members");
    expect(tab("My circles").textContent).toContain("2");
    expect(tab("Joined").textContent).toContain("1");
  });

  it("shows a circle someone added you to under Joined, with who made it", async () => {
    await render();
    await click(tab("Joined"));
    expect(cards()).toEqual(["/circles/2"]);
    expect(text()).toContain("Created by Amy");
    expect(text()).toContain("1 member");
    // You can't manage someone else's circle.
    expect(button("Actions for Inner Circle")).toBeUndefined();
    expect(window.location.search).toBe("?tab=joined");
  });

  it("opens straight on Joined from ?tab=joined", async () => {
    window.history.replaceState(null, "", "/circles?tab=joined");
    await render();
    expect(tab("Joined").getAttribute("aria-selected")).toBe("true");
    expect(cards()).toEqual(["/circles/2"]);
  });

  it("explains an empty Joined tab", async () => {
    fetchMyCircles.mockResolvedValue([myInner]);
    await render();
    await click(tab("Joined"));
    expect(text()).toContain("No joined circles yet");
    expect(text()).toContain("When someone adds you to one of their circles");
  });

  it("treats the API's 'no groups' as an empty list, and shows errors otherwise", async () => {
    fetchMyCircles.mockResolvedValue([]);
    await render();
    expect(text()).toContain("No circles yet");
    act(() => root.unmount());
    root = createRoot(container);
    fetchMyCircles.mockRejectedValue(new Error("offline"));
    await render();
    expect(text()).toContain("Could not load your circles");
  });

  it("still lists a circle whose members couldn't load", async () => {
    fetchGroupDetail.mockImplementation(async (id) => {
      if (id === 3) throw new Error("nope");
      return details[id];
    });
    await render();
    expect(cards()).toEqual(["/circles/1", "/circles/3"]);
    expect(text()).toContain("Open to see members");
  });

  it("sums up circles and people in the header", async () => {
    await render();
    const stat = (label: string) =>
      [...container.querySelectorAll("dl > div")].find(
        (d) => d.querySelector("dt")?.textContent === label,
      )?.querySelector("dd")?.textContent;
    expect(stat("My circles")).toBe("2");
    expect(stat("Joined")).toBe("1");
    expect(stat("People")).toBe("2"); // Bo and Cy, from Book club
  });

  it("ends My circles with a tile that starts a new circle, but not Joined", async () => {
    await render();
    const tile = [...container.querySelectorAll<HTMLButtonElement>("button")].find(
      (b) => b.textContent?.includes("Start a new circle"),
    )!;
    await click(tile);
    expect(sheet().kind).toBe("create");
    await click(tab("Joined"));
    expect(
      [...container.querySelectorAll("button")].some((b) =>
        b.textContent?.includes("Start a new circle"),
      ),
    ).toBe(false);
  });

  it("creates a circle from the header", async () => {
    await render();
    await click(button("Create circle")!);
    expect(sheet().kind).toBe("create");
  });

  it("offers manage, edit and delete on your own circles, but never edit or delete for Inner Circle", async () => {
    await render();
    await click(button("Actions for Book club")!);
    expect(button("Edit circle")).toBeDefined();
    await click(button("Delete circle")!);
    expect(sheet()).toMatchObject({ kind: "delete", circle: "3" });

    await click(button("Actions for Inner Circle")!);
    expect(button("Edit circle")).toBeUndefined();
    expect(button("Delete circle")).toBeUndefined();
    await click(button("Manage members")!);
    expect(sheet()).toMatchObject({ kind: "members", circle: "1" });
  });
});
