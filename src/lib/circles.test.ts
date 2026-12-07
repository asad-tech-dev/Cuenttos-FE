import { describe, expect, it } from "vitest";
import {
  avatarSrc,
  circleLabel,
  circleTint,
  memberCountLabel,
  personName,
  splitCircles,
} from "./circles";
import { Group } from "@/types/group";

const g = (
  id: number,
  createdBy: number,
  extra: Partial<Group> = {},
): Group => ({ id, name: `Circle ${id}`, createdBy, ...extra });

describe("splitCircles", () => {
  it("puts circles made by someone else under joined, including their Inner Circle", () => {
    const groups = [
      g(1, 7, { default: true, name: "Inner Circle" }),
      g(2, 9, { default: true, name: "Inner Circle" }), // the wife's circle
      g(3, 7, { name: "Book club" }),
      g(4, 9, { name: "Family" }),
    ];
    const { mine, joined } = splitCircles(groups, 7);
    expect(mine.map((c) => c.id)).toEqual([1, 3]);
    expect(joined.map((c) => c.id)).toEqual([2, 4]);
  });

  it("lists the default circle first, then the newest", () => {
    const groups = [
      g(1, 7, { createdAt: "2026-01-01T00:00:00Z" }),
      g(2, 7, { createdAt: "2026-03-01T00:00:00Z" }),
      g(3, 7, { default: true, createdAt: "2025-01-01T00:00:00Z" }),
    ];
    expect(splitCircles(groups, 7).mine.map((c) => c.id)).toEqual([3, 2, 1]);
  });

  it("keeps everything under mine when the user or creator is unknown", () => {
    expect(splitCircles([g(1, 9)], null).joined).toEqual([]);
    expect(
      splitCircles([{ id: 2, name: "x" }], 7).mine.map((c) => c.id),
    ).toEqual([2]);
  });
});

describe("labels", () => {
  it("prefixes the emoji when there is one", () => {
    expect(circleLabel({ name: "Family", emoji: "👪" })).toBe("👪 Family");
    expect(circleLabel({ name: "Family", emoji: "" })).toBe("Family");
    expect(circleLabel({ name: "Family", emoji: null })).toBe("Family");
  });

  it("names a person by profile name, then username", () => {
    expect(personName({ profileName: "Amy", username: "amy1" })).toBe("Amy");
    expect(personName({ profileName: " ", username: "amy1" })).toBe("amy1");
    expect(personName(null)).toBe("Someone");
  });

  it("counts members", () => {
    expect(memberCountLabel(1)).toBe("1 member");
    expect(memberCountLabel(0)).toBe("0 members");
  });

  it("gives each circle a stable colour", () => {
    expect(circleTint(3)).toBe(circleTint(3));
    expect(circleTint(3)).not.toBe(circleTint(4));
    expect(circleTint(-1).tile).toBeTruthy();
  });

  it("builds avatar urls", () => {
    expect(avatarSrc(null)).toBe("/default-avatar.png");
    expect(avatarSrc("https://x/y.jpg")).toBe("https://x/y.jpg");
    expect(avatarSrc("a.jpg")).toMatch(/\/uploads\/a\.jpg$/);
  });
});
