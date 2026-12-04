import axios from "axios";

export const apiUrl = "https://to-dos-api.softclub.tj";

export const api = axios.create({ baseURL: apiUrl, timeout: 15_000 });

export type ListResponse<T> = { data: T[]; totalCount: number };

type ProblemDetails = {
  detail?: string;
  title?: string;
  errors?: Record<string, string[]>;
};

export function apiError(error: unknown) {
  if (!axios.isAxiosError<ProblemDetails>(error)) return "Something went wrong.";

  const response = error.response;
  if (!response) return "Could not reach the server. Try again.";
  if (response.status === 404) return "This item no longer exists.";
  if (response.status === 429) return "Too many requests. Try again in a moment.";

  const details = response.data;
  return Object.values(details?.errors ?? {}).flat().join(" ")
    || details?.detail || details?.title || `Request failed (${response.status}).`;
}
