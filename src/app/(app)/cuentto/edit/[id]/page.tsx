"use client";
import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";
import { toast } from "sonner";
import withAuth from "@/components/auth/withAuth";
import CuenttoForm from "@/components/cuentto/form/CuenttoForm";
import { BackIcon } from "@/components/icons";
import Spinner from "@/components/common/Spinner";
import { SkeletonCuenttoDetail } from "@/components/skeletons/CuenttoDetailSkeleton";
import { Cuentto } from "@/types/cuentto";
import { fetchDetailCuentto } from "@/lib/api/cuentto";
import { getCurrentUserId } from "@/lib/api/auth";
import { getCuenttoPath } from "@/lib/cuenttoLink";

function EditCuenttoPage() {
  const router = useRouter();
  const { id } = useParams();
  const cuenttoId = Number(id);
  const [cuentto, setCuentto] = useState<Cuentto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!Number.isFinite(cuenttoId)) {
      setError("Invalid Cuentto.");
      setLoading(false);
      return;
    }
    const load = async () => {
      try {
        setLoading(true);
        const data = await fetchDetailCuentto(cuenttoId);
        const currentUserId = getCurrentUserId();
        if (currentUserId !== data.user.id) {
          toast.error("You can only edit your own Cuenttos.");
          router.replace(getCuenttoPath(data));
          return;
        }
        setCuentto(data);
      } catch (err: unknown) {
        let message = "Could not load this Cuentto.";
        if (axios.isAxiosError(err)) {
          const data = err.response?.data as { message?: string } | undefined;
          message = data?.message ?? message;
        }
        setError(message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [cuenttoId, router]);

  return (
    // Same responsive spacing as /cuentto/create (which renders the same
    // form); the fixed 110px side padding left almost no room on phones.
    <div className="flex flex-col gap-[20px] sm:gap-[30px] w-full py-8 sm:py-10 md:py-[60px] px-4 sm:px-6 md:px-[60px] lg:px-[110px]">
      <div className="flex flex-row justify-between">
        <BackIcon
          width={10}
          height={18}
          className="cursor-pointer text-subtle-black"
          onClick={() => router.back()}
        />
      </div>

      {loading ? (
        <SkeletonCuenttoDetail />
      ) : error ? (
        <p className="text-red-400 text-[14px]">{error}</p>
      ) : cuentto ? (
        <Suspense
          fallback={
            <div className="flex justify-center items-center w-full h-[200px]">
              <Spinner size="w-10 h-10" borderSize="border-4" color="border-violet" />
            </div>
          }
        >
          <CuenttoForm
            mode="edit"
            cuenttoId={cuentto.id}
            initialData={cuentto}
          />
        </Suspense>
      ) : null}
    </div>
  );
}

export default withAuth(EditCuenttoPage);
