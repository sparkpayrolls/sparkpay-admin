import NiceModal from "@ebay/nice-modal-react";
import { ManageStatutoryPaymentReceiptsModalProps } from "./types";
import { ModalLayout } from "../../layouts/modal.layout/modal.layout";
import {
  receiptName,
  RECEIPT_FILES,
  useManageStatutoryPaymentReceipts,
} from "./hooks";
import { FileDrop } from "../../components/file-drop.component/file-drop.component";
import { AppButton } from "../../components/button.component/button.component";
import { IF } from "../../components/if.component/if.component";
import { FlexBox } from "../../components/flexbox/flexbox.component";
import {
  Box,
  Typography,
  Paper,
  LinearProgress,
  Alert,
  Divider,
  Checkbox,
  FormControlLabel,
} from "@mui/material";
import PdfIcon from "@mui/icons-material/Description";

export const ManageStatutoryPaymentReceiptsModal = NiceModal.create(
  (payload: ManageStatutoryPaymentReceiptsModalProps) => {
    const {
      receipts,
      uploadState,
      deleteReceipt,
      openReceipt,
      handleFileUpload,
      handleRefused,
      formatFileSize,
      handleSaveChanges,
      isCompleted,
      toggleCompleted,
      isSaving,
    } = useManageStatutoryPaymentReceipts(payload);

    return (
      <ModalLayout title="Manage Statutory Payment Receipts">
        {(modal) => (
          <Box sx={{ p: 3, minHeight: "100vh" }}>
            {/* Statutory Payment Info */}
            <Paper sx={{ p: 2, mb: 3, bgcolor: "var(--card-muted)" }}>
              <Typography variant="h6" gutterBottom>
                {payload.statutoryPayment.statutoryType} payment
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Amount: ₦{" "}
                {payload.statutoryPayment.totalAmount?.toLocaleString()}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Company: {payload.statutoryPayment.company.name}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Status: {payload.statutoryPayment.status}
              </Typography>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={isCompleted}
                    onChange={toggleCompleted}
                    name="isCompleted"
                    color="primary"
                  />
                }
                label="Mark as completed"
              />
            </Paper>

            <Typography variant="h6" gutterBottom>
              Upload Receipts
            </Typography>
            <FileDrop
              accept={RECEIPT_FILES}
              hint="PDF, JPG or PNG"
              disabled={uploadState.isUploading || isSaving}
              onFiles={handleFileUpload}
              onRefused={handleRefused}
            />

            <Box aria-live="polite" sx={{ my: 2 }}>
              <IF condition={uploadState.isUploading}>
                <Typography variant="body2" gutterBottom>
                  Adding receipts, {Math.round(uploadState.uploadProgress)}%
                </Typography>
                <LinearProgress
                  aria-label="Adding receipts"
                  variant="determinate"
                  value={uploadState.uploadProgress}
                />
              </IF>
              <IF condition={!!uploadState.error}>
                <Alert severity="error">{uploadState.error}</Alert>
              </IF>
            </Box>

            <Typography variant="h6" gutterBottom>
              Receipts ({receipts.length})
            </Typography>
            <IF condition={receipts.length === 0}>
              <Typography variant="body2" color="text.secondary">
                No receipts uploaded yet
              </Typography>
            </IF>
            <ul className="file-list">
              {receipts.map((receipt) => {
                const name = receiptName(receipt);

                return (
                  <li className="file-row" key={receipt.url}>
                    {receipt.type === "image" ? (
                      <img src={receipt.url} alt="" />
                    ) : (
                      <PdfIcon />
                    )}
                    <div>
                      <p title={name}>{name}</p>
                      <small>
                        {receipt.file
                          ? `${formatFileSize(
                              receipt.file.size
                            )}, not saved yet`
                          : "Saved"}
                      </small>
                      <div className="file-row__actions">
                        <button
                          type="button"
                          aria-label={`View ${name}`}
                          onClick={() => openReceipt(receipt)}
                        >
                          View
                        </button>
                        <a
                          href={receipt.url}
                          download={name}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`Download ${name}`}
                        >
                          Download
                        </a>
                        <button
                          type="button"
                          aria-label={`Remove ${name}`}
                          onClick={() => deleteReceipt(receipt.url)}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            {/* Action Buttons */}
            <Divider sx={{ my: 3 }} />
            <FlexBox gap={10} justifyContent="flex-end">
              <AppButton
                variant="contained"
                onClick={handleSaveChanges}
                disabled={uploadState.isUploading || isSaving}
                loading={uploadState.isUploading || isSaving}
              >
                Save Changes
              </AppButton>
            </FlexBox>
          </Box>
        )}
      </ModalLayout>
    );
  }
);
