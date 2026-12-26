/**
 * Swaps technical text ("Request failed with status code 401") for words a
 * person can act on. Sentences our API wrote for people pass through.
 */
const TECHNICAL =
  /status code|^network ?error|^timeout|failed to fetch|^load failed|econn|etimedout|enotfound|socket hang up|e11000|cast to |unexpected (token|end)|is not valid json|internal server error|^unauthorized$|^forbidden|^bad request$|^not found$|^cannot (get|post|put|patch|delete) |pipe down/i;

export const ERROR_TEXT = {
  offline: "We could not reach SparkPay. Check your connection and try again.",
  unclear:
    "We did not get a clear answer, so this may have gone through. Refresh the page and check before you try again.",
  session: "Your session has ended. Please log in again.",
  access: "You do not have access to do this.",
  notFound: "We could not find this. It may have been removed.",
  throttled: "Please wait a minute and try again.",
  server: "Something went wrong on our side. Try again in a few minutes.",
  request: "We could not complete this. Check the details and try again.",
};

export const plainError = (details: {
  /** 0 when no answer came back */
  status: number;
  message?: unknown;
  method?: string;
}) => {
  const { status, message, method = "get" } = details;

  if (status === 0 || [408, 502, 503, 504].includes(status)) {
    // a change may have been saved before the answer was lost
    if (method.toLowerCase() !== "get") return ERROR_TEXT.unclear;
    return status === 0 ? ERROR_TEXT.offline : ERROR_TEXT.server;
  }
  if (status >= 500) return ERROR_TEXT.server;
  if (status === 429) return ERROR_TEXT.throttled;
  if (typeof message === "string" && message && !TECHNICAL.test(message)) {
    return message;
  }
  if (status === 401) return ERROR_TEXT.session;
  if (status === 403) return ERROR_TEXT.access;
  if (status === 404) return ERROR_TEXT.notFound;

  return ERROR_TEXT.request;
};
