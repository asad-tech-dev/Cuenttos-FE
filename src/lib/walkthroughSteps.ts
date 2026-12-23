// The first-run walkthrough's steps, in order. Re-exported from
// `lib/walkthrough.ts`, which holds the rest of the tour's pure logic.

export interface WalkthroughStep {
  id: string;
  title: string;
  body: string;
  /** `data-tour` value of the element to spotlight; none = centered card. */
  target?: string;
}

export const WALKTHROUGH_STEPS: WalkthroughStep[] = [
  {
    id: "welcome",
    title: "Welcome to Cuentto",
    body: "A calm space to think, write freely and share with the people closest to you. Here's a quick look around. It takes less than a minute.",
  },
  {
    id: "think",
    target: "nav-think",
    title: "Think",
    body: "Start here. Today's Prompt gives you something new to reflect on every day, and you can explore more prompts by mood.",
  },
  {
    id: "write",
    target: "nav-write",
    title: "Write",
    body: "Your writing desk. Begin a Cuentto from a prompt or a blank page, then pick a mood and some background music, and share it with your personal circles.",
  },
  {
    id: "share",
    target: "nav-share",
    title: "Share",
    body: "See what's trending and every Cuentto your circles have shared with you.",
  },
  {
    id: "circles",
    target: "nav-circles",
    title: "Circles",
    body: "Create circles for the people closest to you, and find the circles others have added you to under Joined.",
  },
  {
    id: "saved",
    target: "nav-saved",
    title: "Saved",
    body: "Bookmark the Cuenttos that move you and come back to them anytime.",
  },
  {
    id: "profile",
    target: "nav-profile",
    title: "Profile",
    body: "Your Cuenttos, your circles and your account settings, all in one place.",
  },
  {
    id: "tour",
    target: "nav-tour",
    title: "Need a refresher?",
    body: "You can replay this tour from here whenever you like.",
  },
  {
    id: "done",
    title: "You're all set ✨",
    body: "Your words are safe here. Why not write your first Cuentto?",
  },
];
