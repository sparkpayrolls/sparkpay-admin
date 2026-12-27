import { PropsWithChildren, useId, useState } from "react";
import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import Collapse from "@mui/material/Collapse";
import Typography from "@mui/material/Typography";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import TrendingDownIcon from "@mui/icons-material/TrendingDown";
import TrendingFlatIcon from "@mui/icons-material/TrendingFlat";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import { Link } from "react-router-dom";
import { useAppSelector } from "../../state/hooks";
import { IF } from "../../components/if.component/if.component";

export const TrendingIcon = (props: { current: number; previous: number }) => {
  const { current, previous } = props;

  return (
    <>
      <IF condition={current < previous}>
        <Box className="analytics-card__trend" color="error.main">
          <TrendingDownIcon />
        </Box>
      </IF>

      <IF condition={current > previous}>
        <Box className="analytics-card__trend" color="success.main">
          <TrendingUpIcon />
        </Box>
      </IF>

      <IF condition={current === previous}>
        <Box className="analytics-card__trend" color="success.main">
          <TrendingFlatIcon />
        </Box>
      </IF>
    </>
  );
};

/** Says when companies wait for an answer. The menu asks for the count. */
export const WaitingHrRequests = () => {
  const waiting = useAppSelector((state) => state.hrRequestCount);
  if (!waiting) return null;

  return (
    <Alert
      severity="info"
      sx={{ mb: 3 }}
      action={
        <Button component={Link} to="/hr-requests">
          See requests
        </Button>
      }
    >
      {waiting === 1 ? "1 company is" : `${waiting} companies are`} waiting for
      HR features
    </Alert>
  );
};

/** One country's figures, under a heading that opens and closes them. */
export const CountrySection = (
  props: PropsWithChildren<{ name: string; defaultOpen?: boolean }>
) => {
  const { name, defaultOpen = false, children } = props;
  const [open, setOpen] = useState(defaultOpen);
  const contentId = useId();

  return (
    <section>
      <Typography variant="h5" component="h2">
        <ButtonBase
          className="analytics-country"
          aria-expanded={open}
          aria-controls={contentId}
          onClick={() => setOpen(!open)}
        >
          {name}
          <ExpandMoreIcon />
        </ButtonBase>
      </Typography>

      <Collapse in={open} id={contentId}>
        <Box pt={3}>{children}</Box>
      </Collapse>
    </section>
  );
};
