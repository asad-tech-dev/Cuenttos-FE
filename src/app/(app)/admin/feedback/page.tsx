"use client";

import withAdminAuth from "@/components/auth/withAdminAuth";
import AdminFeedbackInbox from "@/components/admin/feedback/AdminFeedbackInbox";

function AdminFeedbackPage() {
  return (
    <div className="mx-auto flex w-full max-w-[1100px] flex-col gap-8 px-4 py-8 sm:px-10 lg:px-[60px]">
      <header className="flex flex-col gap-2">
        <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-violet">
          Admin
        </p>
        <h1 className="text-[26px] font-semibold leading-[32px] text-subtle-black sm:text-[32px] sm:leading-[38px]">
          User Feedback
        </h1>
        <p className="max-w-[640px] text-[14px] leading-[22px] text-gray">
          Everything users send from the Feedback page, newest first. Use
          &ldquo;Reply by email&rdquo; to answer someone directly.
        </p>
      </header>

      <AdminFeedbackInbox />
    </div>
  );
}

export default withAdminAuth(AdminFeedbackPage);
