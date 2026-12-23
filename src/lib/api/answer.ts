import axios from "axios";
import { API_URL, jsonAuthHeaders } from "./client";

export interface Answer {
  id: number;
  questionId: number;
  userId: number;
  text: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface SubmitAnswerPayload {
  questionId: number;
  text: string;
}

export const submitAnswer = async (
  payload: SubmitAnswerPayload,
): Promise<Answer> => {
  const response = await axios.post(`${API_URL}/api/answers`, payload, {
    headers: jsonAuthHeaders(),
  });
  return response.data?.answer ?? response.data;
};
