"use client";

import { useState } from "react";
import { toast } from "sonner";
import { describeThinkApiError } from "@/lib/api/think";

interface UsePendingDeleteOptions {
  /** Deletes the item on the server. */
  remove: (id: number) => Promise<unknown>;
  successMessage: string;
  errorFallback: string;
  /** Refreshes the list once the item is gone. */
  onDeleted: () => Promise<void>;
}

/**
 * The "Delete …?" confirmation flow: which item is awaiting confirmation,
 * whether its delete is in flight, and the confirm handler.
 */
export function usePendingDelete<T extends { id: number }>({
  remove,
  successMessage,
  errorFallback,
  onDeleted,
}: UsePendingDeleteOptions) {
  const [pendingDelete, setPendingDelete] = useState<T | null>(null);
  const [deleting, setDeleting] = useState(false);

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await remove(pendingDelete.id);
      toast.success(successMessage);
      setPendingDelete(null);
      await onDeleted();
    } catch (err) {
      console.error(err);
      toast.error(describeThinkApiError(err, errorFallback));
    } finally {
      setDeleting(false);
    }
  };

  return { pendingDelete, setPendingDelete, deleting, confirmDelete };
}
