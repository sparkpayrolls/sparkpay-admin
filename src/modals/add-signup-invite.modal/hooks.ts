import { NiceModalHandler } from "@ebay/nice-modal-react";
import { FormikHelpers } from "formik";
import { $api } from "../../helpers/api/api";
import { describeError, Failure } from "../../helpers/errors/notify-error";
import { useState } from "react";
import { snackbar } from "../../state/reducers/snackbar/snackbar.reducer";

export const useAddSignupInviteModal = (modal: NiceModalHandler) => {
  const [error, setError] = useState<Failure | null>(null);
  const initialValues = {
    firstName: "",
    lastName: "",
    company: "",
    email: "",
  };
  const handleSubmit = (
    values: typeof initialValues,
    helpers: FormikHelpers<typeof initialValues>
  ) => {
    helpers.setSubmitting(true);
    setError(null);

    $api.adminAuth
      .createSignupInviteToken(values)
      .then((resp) => {
        navigator.clipboard.writeText(
          `https://www.sparkpayhq.com/create-account?inviteCode=${resp.data.token}`
        );
        snackbar({
          open: true,
          message: "Invite link copied to clipboard!",
        });
        modal.resolve(resp);
        setTimeout(modal.hide.bind(modal), 5);
      })
      .catch((error) => {
        const known = Object.keys(error.errors || {}).filter(
          (field) => field in initialValues
        );
        if (error.status === 422 && known.length) {
          return helpers.setErrors(error.errors);
        }

        setError(describeError(error, "Invite not created"));
      })
      .finally(() => {
        helpers.setSubmitting(false);
      });
  };

  return {
    handleSubmit,
    initialValues,
    error,
    clearError() {
      setError(null);
    },
  };
};
