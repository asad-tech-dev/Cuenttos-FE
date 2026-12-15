import { describe, it, expect } from "vitest";
import { getMoodPalette } from "./moodPalette";

describe("getMoodPalette", () => {
  it("uses the API's three colours as they are", () => {
    expect(
      getMoodPalette({
        title: "Calm",
        color: "#E3F1F5",
        accentColor: "#2E8BA8",
        textColor: "#1D5868",
      }),
    ).toEqual({
      background: "#E3F1F5",
      accent: "#2E8BA8",
      text: "#1D5868",
      ring: false,
    });
  });

  it("derives a visible dot when the API only sends `color`", () => {
    const { background, accent, text } = getMoodPalette({
      title: "Serenity and Renewal",
      color: "#90EE90",
    });
    expect(background).toBe("#90EE90");
    expect(accent).toMatch(/^#[0-9a-f]{6}$/);
    expect(accent).not.toBe("#90ee90");
    expect(text).toBe("#000000");
  });

  it("treats empty colours as missing and survives having no mood", () => {
    const fallback = {
      background: "#EEEAFE",
      accent: "#5D4DBE",
      text: "#000000",
      ring: false,
    };
    expect(
      getMoodPalette({ title: "X", color: "", accentColor: "", textColor: "" }),
    ).toEqual(fallback);
    expect(getMoodPalette(null)).toEqual(fallback);
    expect(getMoodPalette(undefined)).toEqual(fallback);
  });

  it("marks only Not Sure as a ring", () => {
    expect(getMoodPalette({ title: "Not Sure" }).ring).toBe(true);
    expect(getMoodPalette({ title: "Daring" }).ring).toBe(false);
  });
});
