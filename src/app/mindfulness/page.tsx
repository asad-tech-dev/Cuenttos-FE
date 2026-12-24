import { redirect } from "next/navigation";

// The Mindfulness page is disabled and no longer accessible from the Write flow.
// Redirect any direct visits to /cuentto/create. (The original guided-question
// implementation lives in git history if it is ever revived.)
export default function MindfulnessPage() {
  redirect("/cuentto/create");
}
