import AsyncStorage from '@react-native-async-storage/async-storage';

import { API_BASE_URL } from "../../config/api";

type ApiOptions = RequestInit & {
  auth?: boolean;
};

export async function apiFetch(path: string, options: ApiOptions = {}) {
  const { auth = false, headers, ...rest } = options;

  const token = auth ? await AsyncStorage.getItem('auth_token') : null;

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(headers || {}),
    },
  });

  const text = await response.text();
  const data = text ? JSON.parse(text) : {};

  if (!response.ok) {
    throw new Error(data?.error || data?.message || 'Something went wrong');
  }

  return data;
}