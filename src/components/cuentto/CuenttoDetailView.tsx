"use client";
import { useRouter } from "next/navigation";
import { SkeletonCuenttoDetail } from "@/components/skeletons/CuenttoDetailSkeleton";
import CustomToast from "@/components/toasts/ComingSoonToast";
import { OptionIcon, BackIcon, VolumeIcon } from "@/components/icons";
import { Cuentto } from "@/types/cuentto";
import { useCuenttoDetail } from "./detail/useCuenttoDetail";
import { useBackgroundMusic } from "./detail/useBackgroundMusic";
import CuenttoNotFound from "./detail/CuenttoNotFound";
import CuenttoHeroCard from "./detail/CuenttoHeroCard";
import BackgroundMusicControl from "./detail/BackgroundMusicControl";
import CuenttoDescription from "./detail/CuenttoDescription";
import CuenttoActionsBar from "./detail/CuenttoActionsBar";
import JoinCuenttoBanner from "./detail/JoinCuenttoBanner";

interface CuenttoDetailViewProps {
  // Fetches the cuentto for whichever URL shape the caller resolved
  // (numeric id, or username/slug) — this view doesn't know or care which.
  fetchCuentto: () => Promise<Cuentto>;
  // False when the route params themselves are malformed (e.g. a non-numeric
  // id), so we can show "not found" without ever calling fetchCuentto.
  paramsValid: boolean;
  isFeatured: boolean;
}

function CuenttoDetailView({
  fetchCuentto,
  paramsValid,
  isFeatured,
}: CuenttoDetailViewProps) {
  const router = useRouter();
  const { cuentto, loading, needsAuth, isAuthenticated, notFound } =
    useCuenttoDetail(fetchCuentto, paramsValid);
  const { audioRef, isPlaying, setIsPlaying, togglePlayPause } =
    useBackgroundMusic(loading, cuentto);

  if (notFound) {
    return <CuenttoNotFound isAuthenticated={isAuthenticated} />;
  }

  if (needsAuth === null || loading) {
    return (
      <div className="flex flex-col gap-6 md:gap-[30px] w-full pt-5 pb-8 md:pt-8 md:pb-[60px] px-4 sm:px-6 md:px-[110px]">
        <SkeletonCuenttoDetail />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 md:gap-[30px] w-full pt-5 pb-8 md:pt-8 md:pb-[60px] px-4 sm:px-6 md:px-[110px]">
      <div className="flex flex-row justify-between">
        <BackIcon
          width={10}
          height={18}
          className="cursor-pointer text-subtle-black"
          onClick={() => router.back()}
        />
        <OptionIcon
          width={4}
          height={16}
          color="black"
          className="cursor-pointer"
          onClick={() => CustomToast()}
        />
      </div>
      <CuenttoHeroCard cuentto={cuentto} isFeatured={isFeatured} />
      <div className="flex flex-row flex-wrap gap-y-3 justify-between items-center border-b border-light-gray pb-4 md:pb-5">
        <div className="flex flex-row items-center gap-5 sm:gap-[40px]">
          <p className="text-[16px] font-medium text-black">
            {cuentto?.duration} min read
          </p>

          <VolumeIcon
            width={18}
            height={16}
            className="cursor-pointer text-gray-9"
          />
        </div>
        {cuentto?.music && (
          <BackgroundMusicControl
            music={cuentto.music}
            audioRef={audioRef}
            isPlaying={isPlaying}
            onTogglePlay={togglePlayPause}
            onPlayingChange={setIsPlaying}
          />
        )}
      </div>
      <CuenttoDescription description={cuentto?.description} />
      <CuenttoActionsBar cuentto={cuentto} isAuthenticated={isAuthenticated} />

      {!isAuthenticated && cuentto && <JoinCuenttoBanner cuentto={cuentto} />}
    </div>
  );
}
export default CuenttoDetailView;
