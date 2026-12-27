import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import { useState } from "react";
import { AppButton } from "../../components/button.component/button.component";
import { FormError } from "../../components/form-error.component/form-error.component";
import { $api } from "../../helpers/api/api";
import { HttpError } from "../../helpers/api/modules/base/http.error";
import { CompanyHrRequest } from "../../helpers/api/modules/hr-charges/types";
import { Failure } from "../../helpers/errors/notify-error";
import { employeeCount, listWords } from "../../helpers/hr-charges/hr-charges";
import {
  describePlanFailure,
  formatKobo,
  moduleLabel,
} from "../../helpers/hr-plans/hr-plans";
import { FeatureDecision } from "./feature-decision.component";
import { useDecision } from "./use-decision.hook";

type Props = {
  view: CompanyHrRequest;
  /** Asks the server again. null when that failed. */
  reload(): Promise<CompanyHrRequest | null>;
  onAnswered(message: string): void;
};

/** What the employer waits for: a decision and a price for each feature. */
export const DecideRequest = ({ view, reload, onAnswered }: Props) => {
  const decision = useDecision(view);
  const { request, rows, switchingOn, totalKobo } = decision;
  const [failure, setFailure] = useState<Failure | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  /** Says what changed. False when it was refused for another reason. */
  const explainChange = async (before: NonNullable<typeof request>) => {
    const fresh = (await reload())?.request;
    if (fresh === undefined) return false;
    if (fresh?.id !== before.id || fresh.status !== "waiting") {
      decision.reset();
      setNotice("Someone has already answered this request.");
      return true;
    }
    if (fresh.version === before.version) return false;
    const added = fresh.features.filter(
      (feature) => !before.features.includes(feature)
    );
    setNotice(
      `Nothing was saved, because the request changed while you were looking.${
        added.length
          ? ` The company also asked for ${listWords(added.map(moduleLabel))}.`
          : ""
      } What you typed is still here. Check it, then save again.`
    );
    return true;
  };

  const save = async () => {
    if (!request) return;
    setFailure(null);
    setNotice(null);
    const features = decision.check();
    if (!features) {
      setFailure({
        title: "Answer not saved",
        message: "Some features still need a choice or a price.",
      });
      return;
    }

    setSaving(true);
    try {
      await $api.hrSuiteRequests.decide(request.id, {
        version: request.version,
        features,
      });
      decision.reset();
      onAnswered(
        switchingOn.length
          ? `${listWords(switchingOn.map(moduleLabel))} switched on for ${
              view.company.name
            }`
          : "Answer saved. Nothing was switched on"
      );
    } catch (error) {
      const isConflict = error instanceof HttpError && error.status === 409;
      if (!isConflict || !(await explainChange(request))) {
        setFailure(describePlanFailure(error, "Answer not saved"));
      }
    } finally {
      setSaving(false);
    }
  };

  const who = request?.requestedBy?.name;

  return (
    <>
      <div role="alert">
        {notice && (
          <Alert severity="warning" role={undefined} sx={{ mb: 2 }}>
            {notice}
          </Alert>
        )}
      </div>
      {request && (
        <Box component="section" aria-label="Decide" sx={{ mb: 4 }}>
          <Typography variant="h6" component="h2" gutterBottom>
            Decide
          </Typography>
          {rows.map((row) => (
            <FeatureDecision
              key={row.state.feature}
              row={row}
              view={view}
              switchingOn={switchingOn}
              disabled={saving}
              onChoose={(on) => decision.choose(row.state.feature, on)}
              onPrice={(draft) => decision.setPrice(row.state.feature, draft)}
            />
          ))}
          <Typography fontWeight={600}>
            Total to switch on: {formatKobo(totalKobo)} a month at today's{" "}
            {employeeCount(view.activeEmployees)}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {who
              ? switchingOn.length
                ? `Saving switches these on now, for employees too, and emails everyone who asked what is on.`
                : "If nothing goes on, we email everyone who asked that we have looked at the request and will be in touch."
              : "The person who asked no longer has an account. Anyone else who asked is emailed."}
          </Typography>
          <Box sx={{ mb: 2 }}>
            <FormError error={failure} onClick={() => setFailure(null)} />
          </Box>
          <AppButton variant="contained" disabled={saving} onClick={save}>
            Save answer
          </AppButton>
        </Box>
      )}
    </>
  );
};
