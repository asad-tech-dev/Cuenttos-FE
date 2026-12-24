import { ReactNode } from "react";

interface CircleHeroProps {
  children: ReactNode;
}

/**
 * The violet banner at the top of the Circles pages, with its two soft
 * decorative rings behind the content.
 */
export default function CircleHero({ children }: CircleHeroProps) {
  return (
    <section className="relative w-full max-w-[984px] overflow-hidden rounded-[24px] bg-violet px-5 py-7 sm:px-10 sm:py-10">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-12 -top-12 h-[200px] w-[200px] rounded-full border-[28px] border-white/10"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-20 right-16 h-[220px] w-[220px] rounded-full bg-white/5"
      />

      <div className="relative z-10 flex flex-col gap-6">{children}</div>
    </section>
  );
}
