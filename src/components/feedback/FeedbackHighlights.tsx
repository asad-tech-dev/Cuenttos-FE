import { Clock3, MessageSquareHeart, Sparkles } from "lucide-react";

const HIGHLIGHTS = [
  {
    Icon: MessageSquareHeart,
    title: "Read by our team",
    body: "Every message reaches the people who build Cuentto.",
  },
  {
    Icon: Sparkles,
    title: "Shapes what's next",
    body: "Your ideas and reports decide what we improve first.",
  },
  {
    Icon: Clock3,
    title: "Takes a minute",
    body: "Pick a topic, add a few words, and send.",
  },
];

/** The "why your feedback matters" card beside (or under) the form. */
export default function FeedbackHighlights() {
  return (
    <aside className="relative overflow-hidden rounded-[20px] bg-gradient-to-br from-dark-violet via-[#3a1f6b] to-violet p-6 sm:p-7 text-white">
      <span
        aria-hidden
        className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-violet-3/40 blur-2xl"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute -bottom-20 -left-10 h-44 w-44 rounded-full bg-violet-2/20 blur-2xl"
      />
      <div className="relative flex flex-col gap-6">
        <div className="flex flex-col gap-2">
          <h2 className="text-[18px] sm:text-[20px] font-semibold leading-[26px]">
            Help us make Cuentto better
          </h2>
          <p className="text-[14px] leading-[21px] text-light-violet/90">
            Love something? Hit a snag? Have an idea? We&apos;d really like to
            hear it.
          </p>
        </div>
        <ul className="grid gap-4 sm:grid-cols-3 xl:grid-cols-1">
          {HIGHLIGHTS.map(({ Icon, title, body }) => (
            <li key={title} className="flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 ring-1 ring-white/15">
                <Icon size={17} strokeWidth={2} aria-hidden />
              </span>
              <span className="flex flex-col gap-0.5">
                <span className="text-[14px] font-semibold">{title}</span>
                <span className="text-[13px] leading-[19px] text-light-violet/80">
                  {body}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}
