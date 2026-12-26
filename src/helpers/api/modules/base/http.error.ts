import { AxiosError } from "axios";
import { ErrorApiResponse } from "../../types";
import { plainError } from "./plain-error";

export class HttpError extends Error {
  public isHttpException = true;
  public name = "HttpException";

  constructor(
    public message: string,
    public status: number,
    public errors: Record<string, unknown>
  ) {
    super(message);
  }

  static parse(error: AxiosError<ErrorApiResponse> | Error) {
    if (error instanceof AxiosError) {
      const status = error.response?.status || 0;

      return new HttpError(
        plainError({
          status,
          message: error.response?.data?.message,
          method: error.config?.method,
        }),
        status,
        error?.response?.data?.errors || {}
      );
    }

    return error;
  }
}
