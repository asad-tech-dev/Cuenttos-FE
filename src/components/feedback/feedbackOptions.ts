import {
  Angry,
  Bug,
  Frown,
  Heart,
  Laugh,
  Lightbulb,
  LucideIcon,
  Meh,
  MessageCircleMore,
  Smile,
} from "lucide-react";
import { FeedbackCategory } from "@/lib/schemas/feedback";

export interface CategoryOption {
  value: FeedbackCategory;
  label: string;
  hint: string;
  Icon: LucideIcon;
  /** Message box placeholder once this category is picked. */
  placeholder: string;
}

export const CATEGORY_OPTIONS: CategoryOption[] = [
  {
    value: "suggestion",
    label: "Suggestion",
    hint: "An idea or improvement",
    Icon: Lightbulb,
    placeholder: "What would make Cuentto better for you?",
  },
  {
    value: "bug",
    label: "Problem",
    hint: "Something isn't working",
    Icon: Bug,
    placeholder:
      "What happened, and what did you expect? Steps to repeat it help a lot.",
  },
  {
    value: "compliment",
    label: "Compliment",
    hint: "Something you love",
    Icon: Heart,
    placeholder: "What do you enjoy most about Cuentto?",
  },
  {
    value: "other",
    label: "Other",
    hint: "Anything else",
    Icon: MessageCircleMore,
    placeholder: "Tell us what's on your mind.",
  },
];

export const DEFAULT_PLACEHOLDER =
  "Tell us what's working, what isn't, or what you'd love to see next.";

export interface RatingOption {
  value: number;
  label: string;
  Icon: LucideIcon;
}

export const RATING_OPTIONS: RatingOption[] = [
  { value: 1, label: "Very poor", Icon: Angry },
  { value: 2, label: "Poor", Icon: Frown },
  { value: 3, label: "Okay", Icon: Meh },
  { value: 4, label: "Good", Icon: Smile },
  { value: 5, label: "Great", Icon: Laugh },
];
