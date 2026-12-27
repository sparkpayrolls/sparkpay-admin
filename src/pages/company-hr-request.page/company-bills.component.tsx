import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import { useCallback, useEffect, useState } from "react";
import { HrBillsTable } from "../../components/hr-bills-table.component/hr-bills-table.component";
import { $api } from "../../helpers/api/api";
import { HrBill } from "../../helpers/api/modules/hr-charges/types";
import { describeError } from "../../helpers/errors/notify-error";
import { billsNote } from "../../helpers/hr-charges/hr-charges";

/** One company's bills. They load on their own, so a failure hides nothing else. */
export const CompanyBills = ({ companyId }: { companyId: string }) => {
  const [bills, setBills] = useState<HrBill[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      setBills((await $api.hrCharges.getBills({ companyId })).data.bills);
    } catch (e) {
      setError(describeError(e, "Bills not loaded").message);
    }
  }, [companyId]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <section aria-label="Bills">
      <Typography variant="h6" component="h2" gutterBottom>
        Bills
      </Typography>
      <Typography
        variant="body2"
        color="text.secondary"
        sx={{ mb: 2, maxWidth: "70ch" }}
      >
        {billsNote(bills ?? [])}
      </Typography>
      {error && (
        <Alert
          severity="error"
          action={<Button onClick={load}>Try again</Button>}
        >
          {error}
        </Alert>
      )}
      {bills && (
        <HrBillsTable bills={bills} emptyText="No bills yet." onChanged={load} />
      )}
    </section>
  );
};
