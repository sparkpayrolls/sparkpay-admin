import NiceModal from "@ebay/nice-modal-react";
import { ChangeEvent, useCallback, useEffect, useState } from "react";
import { $api } from "../../helpers/api/api";
import {
  HrSuiteRequest,
  HrSuiteRequestStatus,
} from "../../helpers/api/modules/hr-suite-requests/types";
import { notifyError } from "../../helpers/errors/notify-error";
import { AnswerHrRequestModal } from "../../modals/answer-hr-request.modal/answer-hr-request.modal";
import { snackbar } from "../../state/reducers/snackbar/snackbar.reducer";

type StatusFilter = HrSuiteRequestStatus | "";

export const useHrRequestsPageContext = () => {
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

  const answer = async (
    request: HrSuiteRequest,
    choice: "switchOn" | "close",
  ) => {
    const done = await NiceModal.show(AnswerHrRequestModal, {
      request,
      answer: choice,
    });
    if (!done) return;
    snackbar({
      open: true,
      message:
        choice === "switchOn"
          ? `The HR Suite is on for ${request.company.name}`
          : "Request closed",
    });
    load();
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
    answer,
  };
};
