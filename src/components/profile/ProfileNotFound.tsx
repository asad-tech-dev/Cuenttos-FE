interface ProfileNotFoundProps {
  onBack: () => void;
}

/** Shown in place of a profile whose owner no longer exists. */
export default function ProfileNotFound({ onBack }: ProfileNotFoundProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center gap-3 py-24 px-4">
      <h1 className="text-[20px] font-bold text-subtle-black">
        Profile not found
      </h1>
      <p className="text-[14px] text-gray">
        This user may have deleted their account.
      </p>
      <button
        type="button"
        onClick={onBack}
        className="mt-2 text-[14px] font-semibold text-violet cursor-pointer hover:underline"
      >
        Go back
      </button>
    </div>
  );
}
