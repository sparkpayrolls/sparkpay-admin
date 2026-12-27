import { Navigate } from "react-router-dom";
import { loginPath } from "../../helpers/safe-path/safe-path";
import { useAppSelector } from "../../state/hooks";

export const WithAuth = <T extends Record<string, unknown>>(
  Comp: React.ComponentType<T>
) => {
  const Wrapper: React.ComponentType<T> = (props) => {
    const user = useAppSelector((state) => state.user);
    if (!user) {
      return <Navigate replace to={loginPath()} />;
    }

    return <Comp {...props} />;
  };

  return Wrapper;
};
