import TextField from "@mui/material/TextField";
import { DesktopDatePicker, LocalizationProvider } from "@mui/x-date-pickers";
import { AdapterMoment } from "@mui/x-date-pickers/AdapterMoment";
import moment from "moment";
import { ReactComponent as CalendarIcon } from "../../assets/icons/demo-bookings.svg";

// The design system's calendar starts on Monday
moment.updateLocale("en", { week: { dow: 1, doy: 4 } });

type DateFieldProps = {
  label: string;
  value?: Date | string | null;
  onChange(value: moment.Moment | null): void;
};

/** One date, written in full, with the calendar from the design system. */
export const DateField = ({ label, value, onChange }: DateFieldProps) => (
  <LocalizationProvider dateAdapter={AdapterMoment}>
    <DesktopDatePicker
      label={label}
      inputFormat="MMMM D, YYYY"
      disableMaskedInput
      components={{ OpenPickerIcon: CalendarIcon }}
      OpenPickerButtonProps={{ className: "date-field__open" }}
      value={value ?? null}
      onChange={(date) => onChange(date as moment.Moment | null)}
      PaperProps={{ className: "date-field__paper" }}
      renderInput={(params) => (
        <TextField
          {...params}
          size="small"
          fullWidth
          helperText={
            params.error ? "Write the date like December 28, 2026" : undefined
          }
        />
      )}
    />
  </LocalizationProvider>
);
