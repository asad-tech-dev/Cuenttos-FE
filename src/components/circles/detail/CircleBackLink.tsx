import Link from "next/link";
import { ArrowLeft } from "lucide-react";

interface CircleBackLinkProps {
  /** The Circles list, on the tab the circle is listed under. */
  href: string;
}

/** The "← Circles" pill at the top of a circle's page. */
export default function CircleBackLink({ href }: CircleBackLinkProps) {
  return (
    <Link
      href={href}
      className="inline-flex h-[36px] w-fit items-center gap-2 rounded-full border border-light-gray bg-white pl-3 pr-4 text-[13px] font-semibold text-dark-gray transition-colors duration-200 hover:border-gray-9 hover:text-subtle-black"
    >
      <ArrowLeft size={15} />
      Circles
    </Link>
  );
}
