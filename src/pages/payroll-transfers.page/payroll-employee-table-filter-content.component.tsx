import {
  Box,
  Button,
  Checkbox,
  FormControl,
  InputLabel,
  ListItemText,
  MenuItem,
  Select,
} from "@mui/material";
import { DateField } from "../../components/date-field.component/date-field.component";
import { IF } from "../../components/if.component/if.component";
import { PayrollEmployeeTableFilterContentProps } from "./types";
import moment from "moment";

export const PayrollEmployeeTableFilterContent = (
  props: PayrollEmployeeTableFilterContentProps
) => {
  const { getCustomChangeHandler, handleChange, handleSubmit, reset, values } =
    props.formContext;
  const {
    transformDateValue = (value: moment.Moment | null) => value?.toDate(),
    statuses,
  } = props;
  const statusItems = statuses?.map((status) => ({
    value: status,
    label: status,
    checked: values.status.includes(status),
  })) || [
    {
      value: "failed",
      label: "Failed",
      checked: values.status.includes("failed"),
    },
    {
      value: "successful",
      label: "Successful",
      checked: values.status.includes("successful"),
    },
    {
      value: "pending",
      label: "Pending",
      checked: values.status.includes("pending"),
    },
    {
      value: "processing",
      label: "Processing",
      checked: values.status.includes("processing"),
    },
  ];

  return (
    <form onSubmit={handleSubmit}>
      <FormControl size="small" sx={{ mb: 2, width: "100%" }}>
        <InputLabel size="small" id="status">
          Status
        </InputLabel>
        <Select
          labelId="status"
          label="Status"
          size="small"
          name="status"
          value={values.status}
          onChange={handleChange}
          multiple
          renderValue={(selected) => selected.join(", ")}
        >
          {statusItems.map((item) => {
            return (
              <MenuItem key={item.value} value={item.value}>
                <Checkbox size="small" checked={item.checked} />
                <ListItemText primary={item.label} />
              </MenuItem>
            );
          })}
        </Select>
      </FormControl>

      <FormControl size="small" sx={{ mb: 3, width: "100%" }}>
        <InputLabel size="small" id="date-period">
          Date Period
        </InputLabel>
        <Select
          labelId="date-period"
          label="Date Period"
          size="small"
          name="datePeriod"
          value={values.datePeriod}
          onChange={handleChange}
        >
          <MenuItem value="">All time</MenuItem>
          <MenuItem value="today">Today</MenuItem>
          <MenuItem value="specific-day">Specific Day</MenuItem>
          <MenuItem value="custom-period">Custom Period</MenuItem>
        </Select>
      </FormControl>

      <Box>
        <IF condition={values.datePeriod === "specific-day"}>
          <DateField
            label="Pick Date"
            value={values.date}
            onChange={getCustomChangeHandler("date", transformDateValue)}
          />
        </IF>

        <IF condition={values.datePeriod === "custom-period"}>
          <Box display="flex" flexDirection="column" gap={2}>
            <DateField
              label="Start Date"
              value={values.startDate}
              onChange={getCustomChangeHandler("startDate", transformDateValue)}
            />
            <DateField
              label="End Date"
              value={values.endDate}
              onChange={getCustomChangeHandler("endDate", transformDateValue)}
            />
          </Box>
        </IF>
      </Box>

      <Box display="flex" justifyContent="space-between" sx={{ mt: 4 }}>
        <Button onClick={reset} size="small" variant="outlined">
          Reset
        </Button>

        <Button type="submit" size="small" variant="contained">
          Apply Filter
        </Button>
      </Box>
    </form>
  );
};
