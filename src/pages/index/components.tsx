import { PropsWithChildren, useId, useState } from "react";
import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import Collapse from "@mui/material/Collapse";
import Typography from "@mui/material/Typography";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import TrendingDownIcon from "@mui/icons-material/TrendingDown";
import TrendingFlatIcon from "@mui/icons-material/TrendingFlat";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import { IF } from "../../components/if.component/if.component";

export const TrendingIcon = (props: { current: number; previous: number }) => {
  const { current, previous } = props;

  return (
    <>
      <IF condition={current < previous}>
        <Box
          className="analytics-card__icon"
          sx={{ background: "transparent" }}
          color="error.main"
          p={0.5}
        >
          <TrendingDownIcon />
        </Box>
      </IF>

      <IF condition={current > previous}>
        <Box
          className="analytics-card__icon"
          sx={{ background: "transparent" }}
          color="success.main"
          p={0.5}
        >
          <TrendingUpIcon />
        </Box>
      </IF>

      <IF condition={current === previous}>
        <Box
          className="analytics-card__icon"
          sx={{ background: "transparent" }}
          color="success.main"
          p={0.5}
        >
          <TrendingFlatIcon />
        </Box>
      </IF>
    </>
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
      <Typography variant="h3" component="h2">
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
