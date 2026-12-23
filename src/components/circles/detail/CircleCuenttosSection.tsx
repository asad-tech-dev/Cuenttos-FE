import Link from "next/link";
import { BookOpen, PenLine } from "lucide-react";
import CuenttoFeedCard from "@/components/cuentto/CuenttoFeedCard";
import { personName } from "@/lib/circles";
import { GroupDetail } from "@/types/group";
import { Cuentto } from "@/types/cuentto";
import CircleRetryBanner from "../CircleRetryBanner";

interface CircleCuenttosSectionProps {
  circle: GroupDetail;
  cuenttos: Cuentto[];
  /** The Cuenttos couldn't be loaded (the circle itself could). */
  failed: boolean;
  isOwner: boolean;
  onRetry: () => void;
  /** A Cuentto in the list was deleted by its author. */
  onCuenttoDeleted: (id: number) => void;
}

/** "Shared with this circle": the circle's feed, or why it is empty. */
export default function CircleCuenttosSection({
  circle,
  cuenttos,
  failed,
  isOwner,
  onRetry,
  onCuenttoDeleted,
}: CircleCuenttosSectionProps) {
  return (
    <section className="flex w-full max-w-[984px] flex-col gap-4">
      <h2 className="flex items-center gap-2 px-1 text-[17px] sm:text-[18px] font-semibold text-subtle-black">
        Shared with this circle
        {!failed && cuenttos.length > 0 && (
          <span className="rounded-full bg-light-violet px-2 py-0.5 text-[12px] font-semibold text-violet tabular-nums">
            {cuenttos.length}
          </span>
        )}
      </h2>
      {failed ? (
        <CircleRetryBanner
          message="Could not load the Cuenttos shared with this circle."
          onRetry={onRetry}
        />
      ) : cuenttos.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-[20px] border border-dashed border-light-gray bg-gray-5 px-6 py-12 text-center">
          <span className="flex h-[60px] w-[60px] items-center justify-center rounded-full bg-light-violet text-violet">
            <BookOpen size={26} />
          </span>
          <h3 className="mt-4 text-[18px] font-semibold text-dark-violet">
            Nothing shared yet
          </h3>
          <p className="mt-2 max-w-[420px] text-[14px] leading-[22px] text-gray">
            {isOwner
              ? "Cuenttos you share with this circle will show up here for everyone in it."
              : `When ${personName(circle.creator)} shares a Cuentto with this circle, it will show up here.`}
          </p>
          {isOwner && (
            <Link
              href={`/cuentto/create?back=${encodeURIComponent(`/circles/${circle.id}`)}`}
              className="mt-6 inline-flex h-[44px] items-center justify-center gap-2 rounded-[100px] bg-violet px-6 text-[14px] font-semibold text-white whitespace-nowrap transition-colors duration-200 hover:bg-violet-3"
            >
              <PenLine size={16} />
              Write a Cuentto
            </Link>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-[20px]">
          {cuenttos.map((cuentto) => (
            <CuenttoFeedCard
              key={cuentto.id}
              cuentto={cuentto}
              onDeleted={onCuenttoDeleted}
            />
          ))}
        </div>
      )}
    </section>
  );
}
