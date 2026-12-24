import { useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import {
  AdminFeedbackItem,
  deleteAdminFeedback,
} from "@/lib/api/adminFeedback";

/**
 * The delete-with-confirmation flow for one piece of feedback: which item is
 * waiting for confirmation, whether the delete is running, and the result.
 */
export function useDeleteFeedback(onDeleted: (id: number) => void) {
  const [pending, setPending] = useState<AdminFeedbackItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const confirmDelete = async () => {
    if (!pending || deleting) return;
    const { id } = pending;
    setDeleting(true);
    try {
      await deleteAdminFeedback(id);
      toast.success("Feedback deleted");
      setPending(null);
      onDeleted(id);
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 404) {
        // Someone else deleted it first: the outcome is the same.
        toast.info("This feedback was already deleted");
        setPending(null);
        onDeleted(id);
      } else {
        // The API's own wording for request problems (e.g. no longer an
        // admin); a friendly line for server and network errors.
        const status = axios.isAxiosError(err) ? err.response?.status : null;
        const apiMessage =
          axios.isAxiosError(err) && status && status < 500
            ? err.response?.data?.message
            : null;
        toast.error(
          apiMessage || "We couldn't delete this feedback. Please try again.",
        );
      }
    } finally {
      setDeleting(false);
    }
  };

  return {
    pending,
    requestDelete: setPending,
    cancelDelete: () => setPending(null),
    deleting,
    confirmDelete,
  };
}
