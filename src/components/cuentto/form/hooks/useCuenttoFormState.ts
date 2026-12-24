import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CuenttoSchema, CuenttoCreateData } from "@/lib/schemas/cuentto";
import { Cuentto } from "@/types/cuentto";

/**
 * The composer's react-hook-form instance, starting from an edited Cuentto
 * or a restored draft when there is one.
 */
export function useCuenttoFormState(initialData?: Partial<Cuentto>) {
  return useForm<CuenttoCreateData>({
    resolver: zodResolver(CuenttoSchema),
    mode: "onChange",
    defaultValues: {
      title: initialData?.title ?? "",
      description: initialData?.description ?? "",
      duration: initialData?.duration ?? 0,
      moodId: initialData?.moodId ?? initialData?.mood?.id ?? 0,
      musicId: initialData?.musicId ?? initialData?.music?.id ?? 0,
      // A new Cuentto is shared publicly by default.
      isPublic: initialData ? (initialData.isPublic ?? false) : true,
      isSelfShared: initialData?.isSelfShared ?? false,
      groupIds: initialData?.groupIds ?? [],
    },
  });
}
