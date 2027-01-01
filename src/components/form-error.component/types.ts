import { Failure } from "../../helpers/errors/notify-error";

export type FormErrorProps = {
  error?: Failure | null;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
};
