import { snackbar } from "../../state/reducers/snackbar/snackbar.reducer";
import { HttpError } from "../api/modules/base/http.error";
import { ERROR_TEXT } from "../api/modules/base/plain-error";

export const ERROR_POPUP_MS = 8000;

export type Failure = { title: string; message: string };

/**
 * The words to show for any error. `title` names what did not happen, such as
 * "Payroll not resumed". Never "Error" or "Failed".
 */
export const describeError = (error: unknown, title: string): Failure =>
  error instanceof HttpError
    ? { title: error.title || title, message: error.message }
    : // a mistake in our own code, not an answer from the API
      { title, message: ERROR_TEXT.server };

/** Pop-up for a background action that failed. Forms use FormError instead. */
export const notifyError = (error: unknown, title: string) => {
  const failure = describeError(error, title);

  snackbar({
    open: true,
    message: `${failure.title}. ${failure.message}`,
    autoHideDuration: ERROR_POPUP_MS,
  });
};
