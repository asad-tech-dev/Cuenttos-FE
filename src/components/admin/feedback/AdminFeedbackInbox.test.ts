import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, createElement } from "react";
import { createRoot, Root } from "react-dom/client";
import type { AdminFeedbackPage } from "@/lib/api/adminFeedback";

const fetchAdminFeedback = vi.fn();
const deleteAdminFeedback = vi.fn();
vi.mock("@/lib/api/adminFeedback", () => ({
  fetchAdminFeedback: (...args: unknown[]) => fetchAdminFeedback(...args),
  deleteAdminFeedback: (...args: unknown[]) => deleteAdminFeedback(...args),
}));
const toast = { success: vi.fn(), error: vi.fn(), info: vi.fn() };
vi.mock("sonner", () => ({ toast }));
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
  deleteAdminFeedback.mockReset();
  Object.values(toast).forEach((fn) => fn.mockReset());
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

describe("deleting feedback", () => {
  const dialog = () => document.querySelector<HTMLElement>('[role="dialog"]');
  const inDialog = (label: string) =>
    [...(dialog()?.querySelectorAll("button") ?? [])].find(
      (b) => b.textContent?.trim() === label,
    )!;
  const deleteButton = (username = "sony") =>
    container.querySelector<HTMLButtonElement>(
      `button[aria-label="Delete feedback from @${username}"]`,
    )!;
  const ids = () =>
    [...container.querySelectorAll("article p")]
      .map((p) => p.textContent)
      .filter((t) => t?.startsWith("Feedback number"));

  beforeEach(async () => {
    let rows = [item(1), item(2), item(3)];
    fetchAdminFeedback.mockImplementation(async () => pageOf(rows));
    deleteAdminFeedback.mockImplementation(async (id: number) => {
      rows = rows.filter((r) => r.id !== id);
    });
    await mount();
  });

  it("asks for confirmation, showing what will be deleted", async () => {
    await click(container.querySelectorAll<HTMLButtonElement>(
      'button[aria-label="Delete feedback from @sony"]',
    )[1]);
    expect(dialog()).not.toBeNull();
    expect(dialog()!.textContent).toContain("Delete this feedback?");
    expect(dialog()!.textContent).toContain("@sony");
    expect(dialog()!.textContent).toContain("Feedback number 2");
    expect(dialog()!.textContent).toContain("can't be undone");
    // The safe choice is focused first.
    expect(document.activeElement?.textContent).toBe("Cancel");
    expect(deleteAdminFeedback).not.toHaveBeenCalled();
  });

  it("does nothing when cancelled", async () => {
    await click(deleteButton());
    await click(inDialog("Cancel"));
    await flush();
    expect(deleteAdminFeedback).not.toHaveBeenCalled();
    expect(ids()).toEqual(["Feedback number 1", "Feedback number 2", "Feedback number 3"]);
  });

  it("deletes the chosen feedback, removes it and refreshes the totals", async () => {
    const callsBefore = fetchAdminFeedback.mock.calls.length;
    await click(container.querySelectorAll<HTMLButtonElement>(
      'button[aria-label="Delete feedback from @sony"]',
    )[1]);
    await click(inDialog("Delete feedback"));
    await flush();
    await flush();
    expect(deleteAdminFeedback).toHaveBeenCalledWith(2);
    expect(toast.success).toHaveBeenCalledWith("Feedback deleted");
    expect(ids()).toEqual(["Feedback number 1", "Feedback number 3"]);
    expect(fetchAdminFeedback.mock.calls.length).toBe(callsBefore + 1);
    expect(dialog()?.getAttribute("data-state") ?? "closed").toBe("closed");
  });

  it("keeps the dialog open, and can't be dismissed, while deleting", async () => {
    let finish!: () => void;
    deleteAdminFeedback.mockImplementation(
      () => new Promise<void>((resolve) => (finish = resolve)),
    );
    await click(deleteButton());
    await click(inDialog("Delete feedback"));
    expect(dialog()!.textContent).toContain("Deleting…");
    expect(inDialog("Cancel").disabled).toBe(true);
    await act(async () => {
      document.dispatchEvent(
        new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
      );
    });
    expect(dialog()?.getAttribute("data-state")).toBe("open");
    await act(async () => finish());
    await flush();
    expect(toast.success).toHaveBeenCalled();
  });

  it("explains a failure and keeps the feedback", async () => {
    deleteAdminFeedback.mockRejectedValue(new Error("offline"));
    await click(deleteButton());
    await click(inDialog("Delete feedback"));
    await flush();
    expect(toast.error).toHaveBeenCalledWith(
      "We couldn't delete this feedback. Please try again.",
    );
    expect(dialog()?.getAttribute("data-state")).toBe("open");
    expect(ids()).toHaveLength(3);
  });

  it("treats feedback someone already deleted as gone", async () => {
    const { AxiosError, AxiosHeaders } = await import("axios");
    deleteAdminFeedback.mockRejectedValue(
      new AxiosError("Not found", "ERR", undefined, undefined, {
        status: 404,
        statusText: "Not Found",
        headers: {},
        config: { headers: new AxiosHeaders() },
        data: { message: "Feedback not found" },
      }),
    );
    await click(deleteButton());
    await click(inDialog("Delete feedback"));
    await flush();
    expect(toast.info).toHaveBeenCalledWith("This feedback was already deleted");
    expect(toast.error).not.toHaveBeenCalled();
  });
});
