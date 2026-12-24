import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, createElement } from "react";
import { createRoot, Root } from "react-dom/client";
import { AxiosError, AxiosHeaders } from "axios";

const submitFeedback = vi.fn();
vi.mock("@/lib/api/feedback", () => ({
  submitFeedback: (...args: unknown[]) => submitFeedback(...args),
}));

const { default: FeedbackForm } = await import("./FeedbackForm");

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT =
  true;

let container: HTMLDivElement;
let root: Root;

const flush = () => act(async () => {});
const text = () => container.textContent ?? "";
const button = (label: string) =>
  [...container.querySelectorAll("button")].find(
    (b) =>
      b.textContent?.trim() === label || b.getAttribute("aria-label") === label,
  )!;
const radio = (value: string) =>
  container.querySelector<HTMLInputElement>(`input[value="${value}"]`)!;
const textarea = () => container.querySelector("textarea")!;

const type = async (value: string) => {
  const el = textarea();
  const setter = Object.getOwnPropertyDescriptor(
    HTMLTextAreaElement.prototype,
    "value",
  )!.set!;
  await act(async () => {
    setter.call(el, value);
    el.dispatchEvent(new Event("input", { bubbles: true }));
  });
};
const click = (el: HTMLElement) =>
  act(async () => {
    el.click();
  });
const send = () => click(button("Send feedback"));

beforeEach(async () => {
  submitFeedback.mockReset();
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
  await act(async () => root.render(createElement(FeedbackForm)));
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

describe("FeedbackForm", () => {
  it("shows no errors until Send is pressed, then explains what's missing", async () => {
    expect(text()).not.toContain("Please choose");
    await send();
    await flush();
    expect(text()).toContain("Please choose what your feedback is about");
    expect(text()).toContain("Please write at least 10 characters");
    expect(submitFeedback).not.toHaveBeenCalled();
  });

  it("clears each error as it is fixed", async () => {
    await send();
    await flush();
    await click(radio("bug"));
    await flush();
    expect(text()).not.toContain("Please choose");
    await type("The share button does nothing on my phone.");
    await flush();
    expect(text()).not.toContain("Please write at least");
  });

  it("sends the trimmed feedback and thanks the user", async () => {
    submitFeedback.mockResolvedValue({ id: 1 });
    await click(radio("compliment"));
    await click(button("Great"));
    await type("   I love writing here every morning.   ");
    await send();
    await flush();
    expect(submitFeedback).toHaveBeenCalledWith({
      category: "compliment",
      rating: 5,
      message: "I love writing here every morning.",
    });
    expect(text()).toContain("Thank you for your feedback!");
    expect(container.querySelector("form")).toBeNull();
  });

  it("treats the rating as optional, and a second tap clears it", async () => {
    submitFeedback.mockResolvedValue({ id: 2 });
    await click(button("Good"));
    expect(button("Good").getAttribute("aria-pressed")).toBe("true");
    await click(button("Good"));
    expect(button("Good").getAttribute("aria-pressed")).toBe("false");
    await click(radio("suggestion"));
    await type("Please add a dark mode for night writing.");
    await send();
    await flush();
    expect(submitFeedback).toHaveBeenCalledWith(
      expect.objectContaining({ rating: null }),
    );
  });

  it("adapts the placeholder to the chosen topic", async () => {
    expect(textarea().placeholder).toMatch(/what's working/);
    await click(radio("bug"));
    expect(textarea().placeholder).toMatch(/What happened/);
  });

  it("shows the API's message when sending fails and keeps what was written", async () => {
    submitFeedback.mockRejectedValue(
      new AxiosError("Too many", "ERR", undefined, undefined, {
        status: 429,
        statusText: "Too Many Requests",
        headers: {},
        config: { headers: new AxiosHeaders() },
        data: { message: "You've sent a lot of feedback recently." },
      }),
    );
    await click(radio("other"));
    await type("Just saying hello to the team!");
    await send();
    await flush();
    expect(container.querySelector('[role="alert"]')?.textContent).toBe(
      "You've sent a lot of feedback recently.",
    );
    expect(textarea().value).toBe("Just saying hello to the team!");
  });

  it("falls back to a friendly message on network errors", async () => {
    submitFeedback.mockRejectedValue(new Error("offline"));
    await click(radio("other"));
    await type("Just saying hello to the team!");
    await send();
    await flush();
    expect(container.querySelector('[role="alert"]')?.textContent).toBe(
      "We couldn't send your feedback. Please try again.",
    );
  });

  it("starts a fresh, empty form from the thank-you screen", async () => {
    submitFeedback.mockResolvedValue({ id: 3 });
    await click(radio("suggestion"));
    await click(button("Okay"));
    await type("Please add a dark mode for night writing.");
    await send();
    await flush();
    await click(button("Send more feedback"));
    expect(container.querySelector("form")).not.toBeNull();
    expect(textarea().value).toBe("");
    expect(radio("suggestion").checked).toBe(false);
    expect(button("Okay").getAttribute("aria-pressed")).toBe("false");
    expect(text()).not.toContain("Please choose");
  });
});
