import { describe, expect, it } from "vitest";
import { FEEDBACK_MESSAGE_MAX, feedbackSchema } from "./feedback";

const valid = {
  category: "suggestion",
  rating: 4,
  message: "I'd love a dark mode for writing at night.",
};

describe("feedbackSchema", () => {
  it("accepts a complete message, with or without a rating", () => {
    expect(feedbackSchema.safeParse(valid).success).toBe(true);
    expect(feedbackSchema.safeParse({ ...valid, rating: null }).success).toBe(
      true,
    );
  });

  it("asks for a category until one is picked", () => {
    const result = feedbackSchema.safeParse({ ...valid, category: null });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].message).toBe(
      "Please choose what your feedback is about",
    );
    expect(
      feedbackSchema.safeParse({ ...valid, category: "spam" }).success,
    ).toBe(false);
  });

  it("only takes whole ratings from 1 to 5", () => {
    for (const rating of [0, 6, 2.5]) {
      expect(feedbackSchema.safeParse({ ...valid, rating }).success).toBe(
        false,
      );
    }
  });

  it("trims the message and checks its length", () => {
    const parsed = feedbackSchema.parse({ ...valid, message: "  Love it all!  " });
    expect(parsed.message).toBe("Love it all!");
    const short = feedbackSchema.safeParse({ ...valid, message: "   short   " });
    expect(short.error?.issues[0].message).toBe(
      "Please write at least 10 characters",
    );
    expect(
      feedbackSchema.safeParse({
        ...valid,
        message: "x".repeat(FEEDBACK_MESSAGE_MAX + 1),
      }).success,
    ).toBe(false);
  });
});
