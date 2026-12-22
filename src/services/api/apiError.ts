import axios from "axios";

export const getApiStatus = (error: unknown): number | undefined => {
  if (axios.isAxiosError(error)) return error.response?.status;
  if (typeof error !== "object" || error === null) return undefined;

  const response = (error as { response?: { status?: unknown } }).response;
  return typeof response?.status === "number" ? response.status : undefined;
};

/** The server's own words for a failed request, when it sent any. */
export const getApiMessage = (error: unknown): string | undefined => {
  if (!axios.isAxiosError(error)) return undefined;
  const data = error.response?.data as
    | string
    | { message?: unknown; title?: unknown; errors?: unknown }
    | undefined;
  if (typeof data === "string") {
    // A proxy answers with a whole HTML page.
    const text = data.trim();
    return text && !text.startsWith("<") ? text : undefined;
  }
  if (!data || typeof data !== "object") return undefined;
  if (typeof data.message === "string" && data.message) return data.message;
  if (data.errors && typeof data.errors === "object") {
    const first = Object.values(data.errors as Record<string, unknown>)
      .flat()
      .find((item): item is string => typeof item === "string");
    if (first) return first;
  }
  if (typeof data.title === "string" && data.title) return data.title;
  return undefined;
};
