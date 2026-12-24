import axios from "axios";
import { API_URL, jsonAuthHeaders } from "./client";
import { FeedbackCategory, FeedbackData } from "@/lib/schemas/feedback";

export interface SubmittedFeedback {
  id: number;
  category: FeedbackCategory;
  rating: number | null;
  createdAt: string;
}

/** Sends the signed-in user's feedback to the Cuentto team. */
export const submitFeedback = async (
  data: FeedbackData,
): Promise<SubmittedFeedback> => {
  const response = await axios.post(`${API_URL}/api/feedback`, data, {
    headers: jsonAuthHeaders(),
  });
  return response.data.feedback;
};
