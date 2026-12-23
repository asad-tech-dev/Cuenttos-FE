import axios from "axios";
import { QuestionGroup } from "@/types/questionGroup";
import { QuestionGroupFormData } from "@/lib/schemas/questionGroup";
import {
  API_URL,
  jsonAuthHeaders,
  NO_CACHE_HEADERS,
} from "./client";

export const fetchQuestionGroups = async (): Promise<QuestionGroup[]> => {
  const response = await axios.get(`${API_URL}/api/question-groups`, {
    headers: jsonAuthHeaders(),
  });
  return (
    response.data.questionGroups ??
    response.data.groups ??
    response.data.data ??
    []
  );
};

export const fetchActiveQuestionGroups = async (): Promise<QuestionGroup[]> => {
  const response = await axios.get(`${API_URL}/api/question-groups/active`, {
    headers: {
      ...jsonAuthHeaders(),
      ...NO_CACHE_HEADERS,
    },
    params: { _: Date.now() },
  });
  const payload = response.data;
  if (Array.isArray(payload)) return payload;
  return (
    payload?.questionGroups ?? payload?.groups ?? payload?.data ?? []
  );
};

export const fetchQuestionGroupById = async (
  id: number
): Promise<QuestionGroup> => {
  const response = await axios.get(`${API_URL}/api/question-groups/${id}`, {
    headers: jsonAuthHeaders(),
  });
  return response.data.questionGroup ?? response.data;
};

export const activateQuestionGroup = async (
  id: number
): Promise<QuestionGroup> => {
  const response = await axios.patch(
    `${API_URL}/api/question-groups/${id}/activate`,
    {},
    { headers: jsonAuthHeaders() }
  );
  return response.data.questionGroup ?? response.data;
};

export const deactivateQuestionGroup = async (
  id: number
): Promise<QuestionGroup> => {
  const response = await axios.patch(
    `${API_URL}/api/question-groups/${id}/deactivate`,
    {},
    { headers: jsonAuthHeaders() }
  );
  return response.data.questionGroup ?? response.data;
};

export const toggleQuestionGroupActive = async (
  id: number,
  isActive: boolean
): Promise<QuestionGroup> =>
  isActive ? activateQuestionGroup(id) : deactivateQuestionGroup(id);

const buildGroupPayload = (data: QuestionGroupFormData) => ({
  title: data.title,
  description: data.description || "",
  moodId: data.moodId,
  questions: data.questions.map((q, index) => ({
    ...(q.id != null ? { id: q.id } : {}),
    text: q.text,
    ...(q.description != null ? { description: q.description } : {}),
    isAnswer: q.isAnswer,
    order: index,
  })),
});

export const createQuestionGroup = async (
  data: QuestionGroupFormData
): Promise<QuestionGroup> => {
  const response = await axios.post(
    `${API_URL}/api/question-groups`,
    buildGroupPayload(data),
    { headers: jsonAuthHeaders() }
  );
  return response.data.questionGroup ?? response.data;
};

export const updateQuestionGroup = async (
  id: number,
  data: QuestionGroupFormData
): Promise<QuestionGroup> => {
  const response = await axios.patch(
    `${API_URL}/api/question-groups/${id}`,
    buildGroupPayload(data),
    { headers: jsonAuthHeaders() }
  );
  return response.data.questionGroup ?? response.data;
};

export const deleteQuestionGroup = async (id: number): Promise<void> => {
  await axios.delete(`${API_URL}/api/question-groups/${id}`, {
    headers: jsonAuthHeaders(),
  });
};
