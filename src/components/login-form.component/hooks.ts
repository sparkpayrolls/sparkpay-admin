import Cookies from "js-cookie";
import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { $api } from "../../helpers/api/api";
import { describeError, Failure } from "../../helpers/errors/notify-error";
import { AUTH_DETAILS, AUTH_TOKEN } from "../../helpers/constants";
import { safePath } from "../../helpers/safe-path/safe-path";
import { useFormContext } from "../../helpers/hooks/use-form-context.hook/use-form-context.hook";
import { useAppDispatch, useAppSelector } from "../../state/hooks";
import { commitUser } from "../../state/reducers/user/user.reducer";

export const useLoginFormContext = () => {
  const user = useAppSelector((state) => state.user);
  const dispatch = useAppDispatch();
  const [searchParams] = useSearchParams();
  const [error, setError] = useState<Failure | null>(null);
  const { isSubmitting, values, handleChange, handleSubmit } = useFormContext({
    async onSubmit(values, helpers) {
      setError(null);
      $api.auth
        .login(values)
        .then(({ user, ...authDetails }) => {
          Cookies.set(AUTH_TOKEN, authDetails.accessToken);
          Cookies.set(AUTH_DETAILS, JSON.stringify(authDetails));
          $api.registerInterceptors(dispatch);
          dispatch(commitUser(user));
        })
        .finally(() => helpers.setSubmitting(false))
        .catch((error) => {
          setError(describeError(error, "Not logged in"));
        });
    },
    initialValues: { username: "", password: "" },
  });

  return {
    error,
    isLoggedIn: !!user,
    isSubmitting,
    redirect: safePath(searchParams.get("redirect")),
    values,
    clearError() {
      setError(null);
    },
    handleChange,
    handleSubmit,
  };
};
