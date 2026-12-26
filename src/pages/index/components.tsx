import { PropsWithChildren, useId, useState } from "react";
import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import Collapse from "@mui/material/Collapse";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import { Icon } from "../../components/icon.component/icon.component";
import { IconName } from "../../components/icon.component/icon-paths";
import { Util } from "../../helpers/util/util";

const trends: Record<string, { icon: IconName; label: string }> = {
  up: { icon: "trending-up", label: "Up on last month" },
  down: { icon: "trending-down", label: "Down on last month" },
  flat: { icon: "arrow-right", label: "Same as last month" },
};

export const TrendingIcon = (props: { current: number; previous: number }) => {
  const { current, previous } = props;
  const trend =
    current > previous ? "up" : current < previous ? "down" : "flat";
  const { icon, label } = trends[trend];

  return (
    <Box
      className={`analytics-card__trend analytics-card__trend--${trend}`}
      role="img"
      aria-label={label}
    >
      <Icon name={icon} strokeWidth={2.2} />
    </Box>
  );
};

export type AnalyticsCardProps = {
  icon: IconName;
  label: string;
  value: number;
  /** Last month's figure. Adds the arrow and the "last month" line. */
  previous?: number;
  format?(value: number): string | number;
  /** White on blue, for the main figures. */
  highlight?: boolean;
};

export const AnalyticsCard = (props: AnalyticsCardProps) => {
  const {
    icon,
    label,
    value,
    previous,
    format = (figure) => figure,
    highlight = false,
  } = props;

  return (
    <Paper
      className={Util.classNames("analytics-card", {
        "analytics-card--highlight": highlight,
      })}
    >
      <Box className="analytics-card__icon">
        <Icon name={icon} />
      </Box>

      <Box className="analytics-card__figure">
        <Typography variant="h4" component="p" fontSize="inherit">
          {format(value)}
        </Typography>
        {previous !== undefined && (
          <TrendingIcon current={value} previous={previous} />
        )}
      </Box>

      <Typography>{label}</Typography>
      {previous !== undefined && (
        <Typography variant="caption" component="p" color="text.secondary">
          {format(previous)} last month
        </Typography>
      )}
    </Paper>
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
          className="analytics__country"
          aria-expanded={open}
          aria-controls={contentId}
          onClick={() => setOpen(!open)}
        >
          {name}
          <Icon name="chevron-down" />
        </ButtonBase>
      </Typography>

      <Collapse in={open} id={contentId}>
        <Box className="analytics__country-figures">{children}</Box>
      </Collapse>
    </section>
  );
};
