import axios from "axios";
import { Mood } from "@/types/mood";
import { API_URL } from "./client";

export const fetchMoods = async (): Promise<Mood[]> => {
  const response = await axios.get(`${API_URL}/api/moods`);
  return response.data.moods;
};