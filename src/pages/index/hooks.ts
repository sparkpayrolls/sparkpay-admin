import { useState, useCallback, useEffect, useRef } from "react";
import { $api } from "../../helpers/api/api";
import { CountryActivity } from "../../helpers/api/modules/dashboard/types";
import { useAppDispatch, useAppSelector } from "../../state/hooks";
import { getDashboardData } from "../../state/reducers/dashboard/dashboard.reducer";
import { useIndexPageContextParam } from "./types";

/** null while it loads, "failed" when it did not. */
export type Activity = CountryActivity[] | "failed" | null;

export const useIndexPageContext = (param: useIndexPageContextParam) => {
  const { getDataRetrievalErrorHandler } = param;
  const dispatch = useAppDispatch();
  const data = useAppSelector((state) => state.dashboard);
  const [loading, setLoading] = useState(false);
  const [activity, setActivity] = useState<Activity>(null);
  const { current: _getDataRetrievalErrorHandler } = useRef(
    getDataRetrievalErrorHandler
  );

  const getActivity = useCallback(
    () =>
      $api.dashboard
        .getActivity()
        .then((answer) =>
          setActivity(Array.isArray(answer) ? answer : "failed")
        )
        .catch(() => setActivity("failed")),
    []
  );

  // the monthly figures and today's load apart, so one can fail alone
  const refresh = useCallback(() => {
    setLoading(true);
    Promise.all([
      getDashboardData(dispatch).catch(_getDataRetrievalErrorHandler(refresh)),
      getActivity(),
    ]).finally(() => setLoading(false));
  }, [_getDataRetrievalErrorHandler, dispatch, getActivity]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { activity, data, loading, refresh };
};
