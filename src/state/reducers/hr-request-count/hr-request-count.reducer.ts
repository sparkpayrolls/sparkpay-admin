import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { $api } from "../../../helpers/api/api";
import { STATE } from "../../../helpers/constants";
import { AppDispatch } from "../../store";

/** Companies waiting for HR features. null while nobody could say. */
export const HrRequestCountSlice = createSlice({
  name: STATE.HR_REQUEST_COUNT,
  initialState: null as number | null,
  reducers: {
    commitHrRequestCount(_state, action: PayloadAction<number | null>) {
      return action.payload;
    },
  },
});

export const { commitHrRequestCount } = HrRequestCountSlice.actions;

/** Never fails: the menu then shows no count rather than a wrong one. */
export const loadHrRequestCount = async (dispatch: AppDispatch) => {
  let waiting: number | null = null;
  try {
    const { data } = await $api.hrSuiteRequests.count();
    if (Number.isInteger(data?.waiting)) waiting = data.waiting;
  } catch {
    // shown as no count
  }
  dispatch(commitHrRequestCount(waiting));
};

export default HrRequestCountSlice.reducer;
