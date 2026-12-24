"use client";

import withAuth from "@/components/auth/withAuth";
import FeedbackForm from "@/components/feedback/FeedbackForm";
import FeedbackHighlights from "@/components/feedback/FeedbackHighlights";

function FeedbackPage() {
  return (
    <div className="flex flex-col gap-8 px-4 sm:px-6 md:px-[60px] lg:px-[90px] py-2 overflow-x-hidden">
      <div className="flex min-w-0 flex-col gap-2">
        <h1 className="text-[26px] sm:text-[30px] font-semibold text-subtle-black">
          Feedback
        </h1>
        <p className="text-[14px] sm:text-[15px] leading-[22px] text-gray max-w-[560px]">
          Tell us what&apos;s working, what isn&apos;t, and what you&apos;d love
          to see next.
        </p>
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <FeedbackForm />
        <FeedbackHighlights />
      </div>
    </div>
  );
}

export default withAuth(FeedbackPage);
