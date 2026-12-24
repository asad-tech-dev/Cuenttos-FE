import Image from "next/image";
import Link from "next/link";
import OnboardHeaderActions from "@/components/layout/OnboardHeaderActions";

export default function OnboardHeader({
  showButtons = true,
}: {
  showButtons?: boolean;
}) {
  return (
    <div className="flex h-[55px] md:px-10 px-4 items-center backdrop-blur-sm justify-between bg-[#09090999]">
      <div>
        <Link href="/">
          <Image
            src="/logo-white.png"
            alt="Logo"
            width={117}
            height={21}
            className="object-cover cursor-pointer"
          />
        </Link>
      </div>

      {showButtons && <OnboardHeaderActions />}
    </div>
  );
}
