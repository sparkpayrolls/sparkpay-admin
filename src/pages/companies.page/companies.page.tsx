import Avatar from "@mui/material/Avatar";
import Chip from "@mui/material/Chip";
import Typography from "@mui/material/Typography";
import moment from "moment";
import { DataTable } from "../../components/datatable.component/datatable.component";
import { Util } from "../../helpers/util/util";
import { WithAuth } from "../../hoc/with-auth.hoc/with-auth.hoc";
import { DashboardLayout } from "../../layouts/dashboard.layout/dashboard.layout";
import { useCompaniesPageContext } from "./hooks";
import NiceModal from "@ebay/nice-modal-react";
import { FundCompanyWalletModal } from "../../modals/fund-company-wallet.modal/fund-company-wallet.modal";
import { DebitCompanyWalletModal } from "../../modals/debit-company-wallet.modal/debit-company-wallet.modal";
import { useNavigate } from "react-router-dom";
import { SetCompanyFeesModal } from "../../modals/set-company-fees.modal/set-company-fees.modal";

function _CompaniesPage() {
  const {
    count,
    data,
    headerRow,
    onPageChange,
    page,
    rowsPerPage,
    onRowsPerPageChange,
    refresh,
    search,
    onSearchChange,
    shouldRefresh,
    title,
    loading,
    deleteCompany,
    setTestAccount,
  } = useCompaniesPageContext();
  const navigate = useNavigate();

  const _data = data.map((item) => {
    const name = `${item?.owner?.user?.firstname} ${item?.owner?.user?.lastname}`;

    return {
      cells: [
        {
          label: (
            <>
              <Typography
                title={item.name}
                className="white-space-nowrap text-clip-200"
              >
                {item.name}
              </Typography>
              {item.isTestAccount && <Chip size="small" label="Test account" />}
            </>
          ),
        },
        { label: item.country.name },
        {
          label: (
            <Typography
              title={item.email}
              className="white-space-nowrap text-clip-200"
            >
              {item.email}
            </Typography>
          ),
        },
        { label: Util.formatMoneyNumber(item.employeeCount, 0) },
        { label: Util.formatMoneyNumber(item.payrollBurden, 0) },
        { label: Util.formatMoneyNumber(item.wallet?.balance, 0) },
        { label: Util.formatMoneyNumber(item.processedPayrollCount, 0) },
        {
          label: (
            <Chip
              size="small"
              label={item.customFees ? "Custom" : "Default"}
              color={item.customFees ? "primary" : "default"}
            />
          ),
        },
        {
          label: (
            <Chip
              avatar={
                item.owner.user?.avatar ? (
                  <Avatar src={item.owner.user.avatar} alt={name} />
                ) : (
                  <Avatar>{name.charAt(0).toUpperCase()}</Avatar>
                )
              }
              label={name}
            />
          ),
        },
        {
          label: (
            <Typography
              title={item.owner.user?.email}
              className="white-space-nowrap text-clip-200"
            >
              {item.owner.user?.email}
            </Typography>
          ),
        },
        {
          label: (
            <Typography className="white-space-nowrap">
              {moment(item.createdAt).format("MMMM DD, YYYY")}
            </Typography>
          ),
        },
      ],
      moreOptions: [
        {
          label: "Feature Switches",
          onClick() {
            navigate(`/companies/${item.id}/features`, {
              state: { companyName: item.name },
            });
          },
        },
        {
          label: "HR request and bills",
          onClick() {
            navigate(`/companies/${item.id}/hr-request`, {
              state: { companyName: item.name },
            });
          },
        },
        {
          label: "HR plan",
          onClick() {
            navigate(`/companies/${item.id}/hr-plan`, {
              state: { companyName: item.name },
            });
          },
        },
        {
          label: item.isTestAccount
            ? "Not a test account"
            : "Mark as test account",
          onClick() {
            setTestAccount(item.id, !item.isTestAccount);
          },
        },
        {
          label: "Delete Company",
          onClick() {
            deleteCompany(item.id);
          },
        },
        {
          label: "Fund Wallet",
          onClick() {
            NiceModal.show(FundCompanyWalletModal, {
              companyId: item.id,
              companyName: item.name,
              companyWalletBalance: item.wallet?.balance,
            }).then(refresh);
          },
        },
        {
          label: "Debit Wallet",
          onClick() {
            NiceModal.show(DebitCompanyWalletModal, {
              companyId: item.id,
              companyName: item.name,
              companyWalletBalance: item.wallet?.balance,
            }).then(refresh);
          },
        },
        {
          label: "Set fees",
          onClick() {
            NiceModal.show(SetCompanyFeesModal, {
              companyId: item.id,
              companyName: item.name,
            }).then(refresh);
          },
        },
      ],
    };
  });

  return (
    <DashboardLayout loading={loading}>
      <DataTable
        count={count}
        data={_data}
        headRow={headerRow}
        onPageChange={onPageChange}
        page={page}
        rowsPerPage={rowsPerPage}
        onRowsPerPageChange={onRowsPerPageChange}
        refresh={refresh}
        search={search}
        searchPlaceholder="Search by name, email or phone"
        onSearchChange={onSearchChange}
        shouldRefresh={shouldRefresh}
        title={title}
      />
    </DashboardLayout>
  );
}

const CompaniesPage = WithAuth(_CompaniesPage);

export default CompaniesPage;
