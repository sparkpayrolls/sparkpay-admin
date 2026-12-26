import Box from "@mui/material/Box";
import { IF } from "../../components/if.component/if.component";
import { Icon } from "../../components/icon.component/icon.component";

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
          <Icon name="trending-down" />
        </Box>
      </IF>

      <IF condition={current > previous}>
        <Box
          className="analytics-card__icon"
          sx={{ background: "transparent" }}
          color="success.main"
          p={0.5}
        >
          <Icon name="trending-up" />
        </Box>
      </IF>

      <IF condition={current === previous}>
        <Box
          className="analytics-card__icon"
          sx={{ background: "transparent" }}
          color="success.main"
          p={0.5}
        >
          <Icon name="arrow-right" />
        </Box>
      </IF>
    </>
  );
};
