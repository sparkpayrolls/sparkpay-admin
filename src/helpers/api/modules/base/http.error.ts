import { AxiosError } from "axios";
import { ErrorApiResponse } from "../../types";
import { plainError, plainFieldErrors } from "./plain-error";

export class HttpError extends Error {
  public isHttpException = true;
  public name = "HttpException";

  constructor(
    /** Safe to show: always wording from plain-error.ts. */
    public message: string,
    public status: number,
    public errors: Record<string, string>,
    /** replaces the caller's title when "not done" would be wrong */
    public title?: string
  ) {
    super(message);
  }

  static parse(error: AxiosError<ErrorApiResponse> | Error) {
    if (error instanceof AxiosError) {
      const { response, config, code } = error;
      const status = response?.status || 0;
      const { message, title } = plainError({
        status,
        message: response?.data?.message,
        method: config?.method,
        url: config?.url,
        timedOut: code === "ECONNABORTED" || code === "ETIMEDOUT",
      });

      return new HttpError(
        message,
        status,
        plainFieldErrors(response?.data?.errors),
        title
      );
    }

    return error;
  }
}
