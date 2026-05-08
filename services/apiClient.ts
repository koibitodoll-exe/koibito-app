// services/apiClient.ts
import { API_BASE_URL } from "../config/api";

export const apiFetch = (path: string, options?: any) => {
  return fetch(`${API_BASE_URL}${path}`, options);
};