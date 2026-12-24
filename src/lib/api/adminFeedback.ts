import axios from "axios";
import { API_URL, authHeader, NO_CACHE_HEADERS } from "./client";
import { FeedbackCategory } from "@/lib/schemas/feedback";

export interface AdminFeedbackItem {
  id: number;
  category: FeedbackCategory;
  rating: number | null;
  message: string;
  createdAt: string;
  user: {
    id: number;
    username: string;
    usernameSlug: string | null;
    email: string;
    profilePicture: string | null;
  };
}

export interface AdminFeedbackPage {
  feedback: AdminFeedbackItem[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
  /** Totals across all feedback, whatever the filters. */
  summary: {
    total: number;
    byCategory: Record<FeedbackCategory, number>;
    ratedCount: number;
    averageRating: number | null;
  };
}

export interface AdminFeedbackQuery {
  page?: number;
  category?: FeedbackCategory | null;
  rating?: number | null;
}

/** Admin only: a page of user feedback, newest first. */
export const fetchAdminFeedback = async (
  { page = 1, category, rating }: AdminFeedbackQuery = {},
  signal?: AbortSignal,
): Promise<AdminFeedbackPage> => {
  const response = await axios.get(`${API_URL}/api/admin/feedback`, {
    params: {
      page,
      ...(category ? { category } : {}),
      ...(rating ? { rating } : {}),
    },
    headers: { ...authHeader(), ...NO_CACHE_HEADERS },
    signal,
  });
  return response.data;
};

/** Admin only: permanently deletes one piece of feedback. */
export const deleteAdminFeedback = async (id: number): Promise<void> => {
  await axios.delete(`${API_URL}/api/admin/feedback/${id}`, {
    headers: authHeader(),
  });
};
