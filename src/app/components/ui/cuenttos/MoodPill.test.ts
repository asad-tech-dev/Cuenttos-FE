import { afterEach, describe, it, expect, vi } from "vitest";
import { act, createElement } from "react";
import { createRoot, Root } from "react-dom/client";
import MoodFilter from "./MoodFilter";
import MoodPill from "./MoodPill";

(
  globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | null = null;
const render = (node: React.ReactNode) => {
  const host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  act(() => root!.render(node));
  return host;
};
afterEach(() => {
  act(() => root?.unmount());
  root = null;
  document.body.innerHTML = "";
});

const calm = { title: "Calm", color: "#E3F1F5", accentColor: "#2E8BA8" };
const dot = (el: Element) => el.querySelector<HTMLElement>("span[aria-hidden]");

describe("MoodPill", () => {
  it("shows the mood's name with its dot colour, white when selected", () => {
    const idle = render(createElement(MoodPill, { mood: calm, selected: false }));
    expect(idle.textContent).toBe("Calm");
    expect(dot(idle)!.style.backgroundColor).toBe("rgb(46, 139, 168)");
    act(() =>
      root!.render(createElement(MoodPill, { mood: calm, selected: true })),
    );
    expect(dot(idle)!.style.backgroundColor).toBe("rgb(255, 255, 255)");
  });

  it("draws Not Sure as a ring and All with no dot", () => {
    const host = render([
      createElement(MoodPill, {
        key: 1,
        mood: { title: "Not Sure", accentColor: "#8E8C96" },
        selected: false,
      }),
      createElement(MoodPill, { key: 2, selected: true }, "All"),
    ]);
    const [notSure, all] = host.querySelectorAll("button");
    expect(dot(notSure)!.style.backgroundColor).toBe("");
    expect(dot(notSure)!.style.borderWidth).toBe("2px");
    expect(all.textContent).toBe("All");
    expect(dot(all)).toBeNull();
  });
});

describe("MoodFilter", () => {
  it("selects a mood, clears it on a second tap, and resets with All", () => {
    Element.prototype.scrollIntoView = vi.fn();
    const onSelect = vi.fn();
    const moods = [{ key: "id:2", ...calm }];
    const host = render(
      createElement(MoodFilter, { moods, selectedKey: null, onSelect }),
    );
    const click = (i: number) =>
      act(() => host.querySelectorAll("button")[i].click());
    click(1);
    expect(onSelect).toHaveBeenLastCalledWith("id:2");
    act(() =>
      root!.render(
        createElement(MoodFilter, { moods, selectedKey: "id:2", onSelect }),
      ),
    );
    expect(
      host.querySelectorAll("button")[1].getAttribute("aria-pressed"),
    ).toBe("true");
    click(1);
    expect(onSelect).toHaveBeenLastCalledWith(null);
    click(0);
    expect(onSelect).toHaveBeenLastCalledWith(null);
  });
});
