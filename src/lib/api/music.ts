import axios from "axios";
import { Music } from "@/types/music";
import { API_URL, authHeader } from "./client";

export const fetchMusics = async (): Promise<Music[]> => {
  const response = await axios.get(`${API_URL}/api/music`, {
    headers: authHeader(),
  });
  return response.data.musics;
};