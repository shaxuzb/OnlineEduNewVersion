import axios from "axios";

export const getApiStatus = (error: unknown): number | undefined => {
  if (axios.isAxiosError(error)) return error.response?.status;
  if (typeof error !== "object" || error === null) return undefined;

  const response = (error as { response?: { status?: unknown } }).response;
  return typeof response?.status === "number" ? response.status : undefined;
};

/** First message of every rejected field; the names come in lower case. */
export const getApiFieldErrors = (error: unknown): Record<string, string> => {
  if (!axios.isAxiosError(error)) return {};
  const errors = (error.response?.data as { errors?: unknown } | undefined)
    ?.errors;
  if (!errors || typeof errors !== "object") return {};
  return Object.fromEntries(
    Object.entries(errors as Record<string, unknown>).flatMap(
      ([name, value]) => {
        const text = Array.isArray(value) ? value[0] : value;
        return typeof text === "string" ? [[name.toLowerCase(), text]] : [];
      },
    ),
  );
};

/** A .NET type name: the text is about the server's code, not for the user. */
const isTechnical = (text: string) => /\b[A-Z]\w+\.[A-Z]\w+\.[A-Z]/.test(text);

/** The server's own words for a failed request, when it sent any. */
export const getApiMessage = (error: unknown): string | undefined => {
  if (!axios.isAxiosError(error)) return undefined;
  const data = error.response?.data as
    | string
    | {
        message?: unknown;
        detail?: unknown;
        title?: unknown;
        errors?: unknown;
      }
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
  // After a crash `detail` may hold the exception text, which helps nobody.
  if (
    (error.response?.status ?? 0) < 500 &&
    typeof data.detail === "string" &&
    data.detail
  ) {
    if (isTechnical(data.detail)) return undefined;
    return data.detail;
  }
  if (typeof data.title === "string" && data.title) return data.title;
  return undefined;
};
