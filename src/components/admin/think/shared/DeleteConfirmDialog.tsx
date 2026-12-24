"use client";

import ConfirmDialog from "@/components/common/ConfirmDialog";

interface DeleteConfirmDialogProps {
  open: boolean;
  title: string;
  description: React.ReactNode;
  loading: boolean;
  /** Called when the dialog is dismissed without deleting. */
  onCancel: () => void;
  onConfirm: () => void | Promise<void>;
}

/** The danger-styled "Delete …?" confirmation used by the admin lists. */
export default function DeleteConfirmDialog({
  open,
  title,
  description,
  loading,
  onCancel,
  onConfirm,
}: DeleteConfirmDialogProps) {
  return (
    <ConfirmDialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onCancel();
      }}
      title={title}
      description={description}
      confirmLabel="Delete"
      cancelLabel="Cancel"
      variant="danger"
      loading={loading}
      onConfirm={onConfirm}
    />
  );
}
