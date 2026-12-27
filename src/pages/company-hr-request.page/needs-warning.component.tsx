import Alert from "@mui/material/Alert";
import {
  CompanyHrRequest,
  HrFeatureState,
} from "../../helpers/api/modules/hr-charges/types";
import { listWords } from "../../helpers/hr-charges/hr-charges";
import { moduleLabel } from "../../helpers/hr-plans/hr-plans";

type Props = {
  state: HrFeatureState;
  view: CompanyHrRequest;
  /** Other features this same save switches on. */
  switchingOn: string[];
};

/** Tells staff when a feature needs another one the company does not have. */
export const NeedsWarning = ({ state, view, switchingOn }: Props) => {
  const isOn = (feature: string) =>
    switchingOn.includes(feature) ||
    !!view.features.find((one) => one.feature === feature)?.isOn;
  const missing = state.needs.filter((feature) => !isOn(feature));
  if (!missing.length) return null;
  const names = listWords(missing.map(moduleLabel));

  return (
    <Alert severity="warning" sx={{ mt: 2 }}>
      {moduleLabel(state.feature)} needs {names}, which {view.company.name} does
      not have. Switch {missing.length === 1 ? "it" : "them"} on too.
    </Alert>
  );
};
