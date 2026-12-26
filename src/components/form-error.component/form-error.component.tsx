import { Alert, AlertTitle, Collapse, IconButton } from "@mui/material";
import { FormErrorProps } from "./types";
import { Icon } from "../icon.component/icon.component";

export const FormError = (props: FormErrorProps) => {
  const { error, onClick } = props;

  return (
    <Collapse in={!!error}>
      <Alert
        action={
          <IconButton
            aria-label="close"
            color="inherit"
            size="small"
            onClick={onClick}
          >
            <Icon name="x" fontSize="inherit" />
          </IconButton>
        }
        severity="error"
      >
        {error && (
          <>
            <AlertTitle>{error.title}</AlertTitle>
            {error.message}
          </>
        )}
      </Alert>
    </Collapse>
  );
};
