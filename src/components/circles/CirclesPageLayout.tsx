import { ReactNode } from "react";

const PAGE_CLASS =
  "flex flex-col gap-6 sm:gap-8 px-4 sm:px-6 md:px-[60px] lg:px-[90px] py-2 pb-10 overflow-x-hidden";

interface CirclesPageLayoutProps {
  children: ReactNode;
}

/** The padded column every Circles page (list and single circle) sits in. */
export default function CirclesPageLayout({ children }: CirclesPageLayoutProps) {
  return <div className={PAGE_CLASS}>{children}</div>;
}
