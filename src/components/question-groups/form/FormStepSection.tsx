"use client";

import { ReactNode } from "react";

interface FormStepSectionProps {
  /** Small eyebrow above the heading, e.g. "Step 1 of 2". */
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
}

/** A form step's card: eyebrow, heading and helper text, then its fields. */
export default function FormStepSection({
  eyebrow,
  title,
  description,
  children,
}: FormStepSectionProps) {
  return (
    <section className="flex flex-col gap-5 rounded-[16px] border border-light-gray bg-white p-6 shadow-[0_4px_24px_rgba(15,15,15,0.04)] sm:p-8">
      <div className="flex flex-col gap-1">
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-violet">
          {eyebrow}
        </p>
        <h2 className="text-[20px] font-semibold text-subtle-black">{title}</h2>
        <p className="text-[13px] text-gray">{description}</p>
      </div>

      {children}
    </section>
  );
}
