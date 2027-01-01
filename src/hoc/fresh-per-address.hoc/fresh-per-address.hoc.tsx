import { Fragment, PropsWithChildren } from "react";
import { useLocation } from "react-router-dom";

/**
 * Starts a list again when only the part after "?" changes. Without it, going
 * from "/payrolls?status=paused" to "/payrolls" would keep the filter.
 */
export const FreshPerAddress = ({ children }: PropsWithChildren<{}>) => (
  <Fragment key={useLocation().search}>{children}</Fragment>
);
