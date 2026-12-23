import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, createElement } from "react";
import { createRoot, Root } from "react-dom/client";
import type { GroupDetail } from "@/types/group";

const ME = 7;
const WIFE = 9;
let routeId = "2";

const fetchGroupDetail = vi.fn<(id: number) => Promise<GroupDetail>>();
const fetchGroupCuenttos = vi.fn<(id: number) => Promise<{ id: number }[]>>();
vi.mock("@/lib/api/group", () => ({
  fetchGroupDetail: (id: number) => fetchGroupDetail(id),
  fetchGroupCuenttos: (id: number) => fetchGroupCuenttos(id),
}));
vi.mock("@/lib/api/auth", () => ({ getCurrentUserId: () => ME }));
vi.mock("@/lib/api/profile", () => ({
  profilePath: (u: { id: number }) => `/profile/${u.id}`,
}));
vi.mock("next/navigation", () => ({
  useParams: () => ({ id: routeId }),
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
}));
vi.mock("next/link", () => ({
  default: ({ href, children, ...rest }: Record<string, unknown>) =>
    createElement("a", { href, ...rest }, children as React.ReactNode),
}));
vi.mock("@/components/auth/withAuth", () => ({
  default: <P,>(Component: P) => Component,
}));
vi.mock("@/components/skeletons/CuenttoFeedSkeleton", () => ({
  SkeletonCuenttoFeed: () => createElement("div"),
}));
vi.mock("@/components/cuentto/CuenttoFeedCard", () => ({
  default: ({ cuentto }: { cuentto: { id: number } }) =>
    createElement("div", { "data-testid": "feed-card" }, String(cuentto.id)),
}));
vi.mock("@/components/circles/CircleSheets", () => ({
  default: ({ state }: { state: { kind: string } | null }) =>
    createElement("div", { "data-testid": "sheet", "data-kind": state?.kind ?? "" }),
}));

const { default: CircleDetailPage } = await import("./page");

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT =
  true;

const person = (id: number, profileName: string) => ({
  id,
  username: profileName.toLowerCase(),
  profileName,
  profilePicture: null,
});

const wifesInner: GroupDetail = {
  id: 2,
  name: "Inner Circle",
  default: true,
  createdBy: WIFE,
  description: "Her private space",
  creator: person(WIFE, "Amy"),
  members: [{ id: 50, role: "member", user: person(ME, "Me") }],
};
const myBookClub: GroupDetail = {
  id: 3,
  name: "Book club",
  emoji: "📚",
  createdBy: ME,
  description: "Reading together",
  creator: person(ME, "Me"),
  members: [{ id: 51, role: "member", user: person(11, "Bo") }],
};

const httpError = (status: number) =>
  Object.assign(new Error(`HTTP ${status}`), {
    isAxiosError: true,
    response: { status },
  });

let container: HTMLDivElement;
let root: Root;
const text = () => container.textContent ?? "";
const button = (label: string) =>
  [...container.querySelectorAll<HTMLButtonElement>("button")].find(
    (b) => b.textContent?.trim() === label,
  );

const render = async () => {
  await act(async () => {
    root.render(createElement(CircleDetailPage as React.ComponentType));
  });
};

beforeEach(() => {
  routeId = "2";
  fetchGroupDetail.mockReset().mockResolvedValue(wifesInner);
  fetchGroupCuenttos.mockReset().mockResolvedValue([{ id: 101 }, { id: 102 }]);
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

describe("Circle page", () => {
  it("shows a joined circle: its creator, its members and what was shared with it", async () => {
    await render();
    expect(fetchGroupDetail).toHaveBeenCalledWith(2);
    expect(text()).toContain("Inner Circle");
    expect(text()).toContain("Created by Amy");
    expect(text()).toContain("Creator");
    expect(text()).toContain("You");
    expect(
      container.querySelectorAll('[data-testid="feed-card"]'),
    ).toHaveLength(2);
    expect(button("Manage members")).toBeUndefined();
    expect(
      container.querySelector('a[href="/circles?tab=joined"]'),
    ).not.toBeNull();
  });

  it("lets the creator manage, edit and delete their circle", async () => {
    routeId = "3";
    fetchGroupDetail.mockResolvedValue(myBookClub);
    await render();
    expect(text()).toContain("You created this circle");
    expect(button("Manage members")).toBeDefined();
    expect(button("Edit")).toBeDefined();
    await act(async () => button("Delete")!.click());
    expect(
      container.querySelector<HTMLElement>('[data-testid="sheet"]')!.dataset.kind,
    ).toBe("delete");
  });

  it("never offers edit or delete on the creator's Inner Circle", async () => {
    fetchGroupDetail.mockResolvedValue({
      ...wifesInner,
      createdBy: ME,
      creator: person(ME, "Me"),
      members: [],
    });
    await render();
    expect(button("Manage members")).toBeDefined();
    expect(button("Edit")).toBeUndefined();
    expect(button("Delete")).toBeUndefined();
    expect(text()).toContain("Nobody is in this circle yet");
  });

  it("shows the first few members, then all of them on request", async () => {
    fetchGroupDetail.mockResolvedValue({
      ...wifesInner,
      members: Array.from({ length: 8 }, (_, i) => ({
        id: 100 + i,
        role: "member" as const,
        user: person(200 + i, `Friend${i}`),
      })),
    });
    await render();
    const people = () => container.querySelectorAll('a[href^="/profile/"]').length;
    expect(people()).toBe(6); // the creator + 5
    const toggle = [...container.querySelectorAll<HTMLButtonElement>("button")].find(
      (b) => b.textContent?.startsWith("Show 3 more"),
    )!;
    await act(async () => toggle.click());
    expect(people()).toBe(9);
    expect(text()).toContain("Show less");
  });

  it("counts members and Cuenttos in the header", async () => {
    await render();
    expect(text()).toContain("1 member");
    expect(text()).toContain("2 Cuenttos");
    expect(text()).toContain("Joined circle");
  });

  it("explains when you're no longer in the circle", async () => {
    fetchGroupCuenttos.mockRejectedValue(httpError(403));
    await render();
    expect(text()).toContain("You're not in this circle");
  });

  it("explains a missing circle", async () => {
    fetchGroupDetail.mockRejectedValue(httpError(404));
    await render();
    expect(text()).toContain("Circle not found");
    routeId = "abc";
    act(() => root.unmount());
    root = createRoot(container);
    await render();
    expect(text()).toContain("Circle not found");
  });

  it("keeps the circle when only its Cuenttos fail to load", async () => {
    fetchGroupCuenttos.mockRejectedValue(new Error("offline"));
    await render();
    expect(text()).toContain("Created by Amy");
    expect(text()).toContain("Could not load the Cuenttos");
  });
});
