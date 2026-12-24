interface CircleMemberSectionHeaderProps {
  label: string;
  action: string;
  onAction: () => void;
}

/** A member picker section's title with its bulk action ("Select all"...). */
export default function CircleMemberSectionHeader({
  label,
  action,
  onAction,
}: CircleMemberSectionHeaderProps) {
  return (
    <div className="flex items-center justify-between px-2">
      <p className="text-[14px] text-gray">{label}</p>
      <button
        type="button"
        onClick={onAction}
        className="text-[14px] font-medium text-violet cursor-pointer hover:underline"
      >
        {action}
      </button>
    </div>
  );
}
