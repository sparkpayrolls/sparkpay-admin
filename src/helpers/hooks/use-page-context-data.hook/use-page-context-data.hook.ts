import { useState, useCallback, useEffect } from "react";
import { useParamStateKey } from "../../../hooks";
import { useAppDispatch, useAppSelector } from "../../../state/hooks";
import { UsePageContextDataParams } from "./types";

/**
 * "/payrolls?status=paused" opens the list already filtered, and
 * "/companies?search=Acme" already searched.
 */
const withFilterFromAddress = <P extends Record<string, unknown>>(
  params: P
) => {
  const address = new URLSearchParams(window.location.search);
  const status = address.getAll("status");
  const search = address.get("search");

  return {
    ...params,
    ...(status.length && Array.isArray(params.status) ? { status } : {}),
    ...(search ? { search } : {}),
  };
};

export const usePageContextData = <
  K,
  P extends Record<string, unknown> = Record<string, unknown>
>(
  params: UsePageContextDataParams<P>
) => {
  const { stateKey, initialParams, getData } = params;
  const dispatch = useAppDispatch();
  const data = useAppSelector((state) => state[stateKey]);
  const [loading, setLoading] = useState(false);
  const [shouldRefresh, setRefresh] = useState(false);
  const [_params, setParams] = useState(() =>
    withFilterFromAddress(initialParams)
  );
  const key = useParamStateKey(_params, data);

  const _getData = useCallback(() => {
    setLoading(true);
    getData(dispatch, _params)
      .catch(() => setRefresh(true))
      .finally(() => setLoading(false));
  }, [dispatch, getData, _params]);

  useEffect(() => {
    _getData();
  }, [_getData]);

  const refresh = () => {
    setRefresh(false);
    _getData();
  };

  const onPageChange = (_: unknown, page: number) => {
    setParams({ ..._params, page });
  };

  // Stable identity: SearchField debounces on it, so it must not be
  // rebuilt every render or the debounce would never accumulate.
  const onSearchChange = useCallback((search: string) => {
    setParams((current) => {
      const next = { ...current, search: search || undefined };
      // A narrower result set can make the current page overshoot.
      if ((current as { search?: string }).search === next.search) {
        return current;
      }

      return { ...next, page: 1 };
    });
  }, []);

  const onRowsPerPageChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setParams({ ..._params, limit: +event.target.value });
  };

  return {
    data: data as unknown as K,
    loading,
    shouldRefresh,
    key,
    page: (_params.page || 0) as number,
    rowsPerPage: (_params.limit || 10) as number,
    search: (_params.search || "") as string,
    params: _params,
    /** Without the address's filter: what a filter form resets to. */
    unfilteredParams: initialParams,
    setParams,
    onPageChange,
    onRowsPerPageChange,
    onSearchChange,
    refresh,
    setLoading,
  };
};
