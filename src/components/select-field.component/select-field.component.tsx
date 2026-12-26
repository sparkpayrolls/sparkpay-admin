import { MenuItem, Select } from "@mui/material";
import styled from "@emotion/styled";
import { radius } from "../../helpers/theme-options";

export const AppSelect = styled(Select)({
  borderRadius: radius.small,
});

export const AppSelectMenuItem = styled(MenuItem)({
  borderRadius: radius.small,
});
