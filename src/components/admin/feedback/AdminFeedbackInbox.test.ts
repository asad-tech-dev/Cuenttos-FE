import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, createElement } from "react";
import { createRoot, Root } from "react-dom/client";
import type { AdminFeedbackPage } from "@/lib/api/adminFeedback";

const fetchAdminFeedback = vi.fn();
vi.mock("@/lib/api/adminFeedback", () => ({
  fetchAdminFeedback: (...args: unknown[]) => fetchAdminFeedback(...args),
}));
vi.mock("next/image", () => ({
  default: ({ src, alt }: { src: string; alt: string }) =>
    createElement("img", { src, alt }),
}));

const { default: AdminFeedbackInbox } = await import("./AdminFeedbackInbox");

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT =
  true;
Element.prototype.scrollIntoView = vi.fn();

const item = (id: number, overrides: object = {}) => ({
  id,
  category: "bug",
  rating: 2,
  message: `Feedback number ${id}`,
  createdAt: "2026-12-24T10:00:00.000Z",
  user: {
    id: 5,
    username: "sony",
    usernameSlug: "sony",
    email: "sony@example.com",
    profilePicture: null,
  },
  ...overrides,
});

const pageOf = (
  feedback: ReturnType<typeof item>[],
  { page = 1, totalPages = 1, total = feedback.length } = {},
): AdminFeedbackPage =>
  ({
    feedback,
    pagination: { page, limit: 20, total, totalPages },
    summary: {
      total: 12,
      byCategory: { suggestion: 4, bug: 5, compliment: 2, other: 1 },
      ratedCount: 9,
      averageRating: 3.6,
    },
  }) as AdminFeedbackPage;

let container: HTMLDivElement;
let root: Root;
const flush = () => act(async () => {});
const text = () => container.textContent ?? "";
const button = (label: string) =>
  [...container.querySelectorAll("button")].find(
    (b) =>
      b.textContent?.trim() === label ||
      b.textContent?.trim().startsWith(label) ||
      b.getAttribute("aria-label") === label,
  )!;
const click = (el: Element) =>
  act(async () => {
    (el as HTMLElement).click();
  });
const lastQuery = () => fetchAdminFeedback.mock.calls.at(-1)![0];

const mount = async () => {
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  await act(async () => root.render(createElement(AdminFeedbackInbox)));
  await flush();
};

// Braces matter: a function returned from beforeEach runs as its cleanup.
beforeEach(() => {
  fetchAdminFeedback.mockReset();
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

describe("AdminFeedbackInbox", () => {
  it("shows the totals and the feedback with its sender", async () => {
    fetchAdminFeedback.mockResolvedValue(pageOf([item(1), item(2, { rating: null })]));
    await mount();
    expect(lastQuery()).toEqual({ page: 1, category: null, rating: null });
    expect(text()).toContain("Total feedback12");
    expect(text()).toContain("3.6");
    expect(text()).toContain("From 9 ratings");
    expect(text()).toContain("@sony");
    expect(text()).toContain("Feedback number 1");
    expect(text()).toContain("2/5 · Poor");
    expect(text()).toContain("Not rated");
    const reply = container.querySelector<HTMLAnchorElement>('a[href^="mailto:"]')!;
    expect(reply.getAttribute("href")).toBe(
      "mailto:sony@example.com?subject=Re%3A%20your%20Cuentto%20feedback",
    );
    expect(container.querySelector('a[href="/profile/sony"]')).not.toBeNull();
  });

  it("filters by topic and rating, starting again from page 1", async () => {
    fetchAdminFeedback.mockResolvedValue(
      pageOf([item(1)], { page: 1, totalPages: 3, total: 50 }),
    );
    await mount();
    await click(button("Next"));
    await flush();
    expect(lastQuery()).toMatchObject({ page: 2 });

    await click(button("Problem"));
    await flush();
    expect(lastQuery()).toEqual({ page: 1, category: "bug", rating: null });

    const select = container.querySelector("select")!;
    await act(async () => {
      select.value = "5";
      select.dispatchEvent(new Event("change", { bubbles: true }));
    });
    await flush();
    expect(lastQuery()).toEqual({ page: 1, category: "bug", rating: 5 });

    // Tapping the active topic again clears it.
    await click(button("Problem"));
    await flush();
    expect(lastQuery()).toEqual({ page: 1, category: null, rating: 5 });
  });

  it("pages through results", async () => {
    fetchAdminFeedback.mockImplementation(async ({ page }: { page: number }) =>
      pageOf([item(page)], { page, totalPages: 2, total: 21 }),
    );
    await mount();
    expect(text()).toContain("Page 1 of 2");
    expect(button("Previous").disabled).toBe(true);
    await click(button("Next"));
    await flush();
    expect(text()).toContain("Page 2 of 2");
    expect(button("Next").disabled).toBe(true);
    expect(Element.prototype.scrollIntoView).toHaveBeenCalled();
  });

  it("explains an empty inbox, and an empty filter with a way out", async () => {
    fetchAdminFeedback.mockResolvedValue(pageOf([]));
    await mount();
    expect(text()).toContain("No feedback yet");
    await click(button("Compliment"));
    await flush();
    expect(text()).toContain("No feedback matches these filters");
    await click(button("Clear filters"));
    await flush();
    expect(lastQuery()).toEqual({ page: 1, category: null, rating: null });
  });

  it("collapses long messages behind Show more", async () => {
    const long = "word ".repeat(120);
    fetchAdminFeedback.mockResolvedValue(pageOf([item(1, { message: long })]));
    await mount();
    expect(text()).not.toContain(long.trim());
    await click(button("Show more"));
    expect(text()).toContain(long.trim());
    expect(button("Show less")).toBeTruthy();
  });

  it("shows an error with a retry", async () => {
    fetchAdminFeedback.mockRejectedValueOnce(new Error("offline"));
    await mount();
    expect(text()).toContain("We couldn't load feedback. Please try again.");
    fetchAdminFeedback.mockResolvedValue(pageOf([item(1)]));
    await click(button("Try again"));
    await flush();
    expect(text()).toContain("Feedback number 1");
  });

  it("moves to the last page when the current one no longer exists", async () => {
    fetchAdminFeedback.mockImplementation(async ({ page }: { page: number }) =>
      page > 2
        ? pageOf([], { page, totalPages: 2, total: 21 })
        : pageOf([item(page)], { page, totalPages: page === 1 ? 3 : 2, total: 21 }),
    );
    await mount();
    await click(button("Next"));
    await flush();
    await click(button("Next"));
    await flush();
    await flush();
    expect(lastQuery()).toMatchObject({ page: 2 });
    expect(text()).toContain("Feedback number 2");
  });
});
