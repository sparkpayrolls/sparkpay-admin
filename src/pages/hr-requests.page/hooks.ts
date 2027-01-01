import NiceModal from "@ebay/nice-modal-react";
import { ChangeEvent, useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { $api } from "../../helpers/api/api";
import {
  HrSuiteRequest,
  HrSuiteRequestStatus,
} from "../../helpers/api/modules/hr-suite-requests/types";
import { notifyError } from "../../helpers/errors/notify-error";
import { CloseHrRequestModal } from "../../modals/close-hr-request.modal/close-hr-request.modal";
import { useAppDispatch } from "../../state/hooks";
import { loadHrRequestCount } from "../../state/reducers/hr-request-count/hr-request-count.reducer";
import { snackbar } from "../../state/reducers/snackbar/snackbar.reducer";

type StatusFilter = HrSuiteRequestStatus | "";

export const useHrRequestsPageContext = () => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [requests, setRequests] = useState<HrSuiteRequest[]>([]);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<StatusFilter>("waiting");
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(100);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await $api.hrSuiteRequests.list(status || undefined);
      setRequests(data);
    } catch (e) {
      notifyError(e, "HR requests not loaded");
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => {
    load();
  }, [load]);

  const open = ({ company }: HrSuiteRequest) =>
    navigate(`/companies/${company.id}/hr-request`, {
      state: { companyName: company.name },
    });

  const close = async (request: HrSuiteRequest) => {
    const done = await NiceModal.show(CloseHrRequestModal, { request });
    if (!done) return;
    snackbar({ open: true, message: "Request closed" });
    load();
    loadHrRequestCount(dispatch);
  };

  return {
    // the server sends them all at once; -1 is the table's "All"
    requests:
      rowsPerPage < 0
        ? requests
        : requests.slice((page - 1) * rowsPerPage, page * rowsPerPage),
    count: requests.length,
    loading,
    status,
    page,
    rowsPerPage,
    onFilterStatus: (next: StatusFilter) => {
      setStatus(next);
      setPage(1);
    },
    onPageChange: (_e: unknown, next: number) => setPage(next),
    onRowsPerPageChange: (
      e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    ) => {
      setRowsPerPage(parseInt(e.target.value, 10));
      setPage(1);
    },
    refresh: load,
    open,
    close,
  };
};
