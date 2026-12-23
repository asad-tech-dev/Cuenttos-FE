import { Question } from "@/types/questionGroup";

/** The song picked as a Cuentto's background music. */
export interface SelectedMusic {
  id: number;
  name: string;
  musicFile: string;
  albumArt: string;
  artist: string;
}

/** A prompt picked on /think, shown at the top of the writing step. */
export interface WritingPrompt {
  groupTitle: string;
  question: Question;
}

/** A challenge's instructions, shown above the editor while writing. */
export interface ChallengeInfo {
  title: string;
  description: string;
}

/** A share-list choice: "all" (Public), "self" (My Journal) or a circle id. */
export type ShareValue = string | number;

/** The screen the share drawer is showing. */
export type ShareView = "options" | "createCircle" | "circleMembers";
