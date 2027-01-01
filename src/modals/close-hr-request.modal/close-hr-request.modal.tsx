import NiceModal, { useModal } from "@ebay/nice-modal-react";
import { useState } from "react";
import { AppButton } from "../../components/button.component/button.component";
import { FlexBox } from "../../components/flexbox/flexbox.component";
import { FormError } from "../../components/form-error.component/form-error.component";
import { $api } from "../../helpers/api/api";
import { HrSuiteRequest } from "../../helpers/api/modules/hr-suite-requests/types";
import { describeError, Failure } from "../../helpers/errors/notify-error";
import { ModalLayout } from "../../layouts/modal.layout/modal.layout";

type Props = { request: HrSuiteRequest };

/** Closes a request without changing what the company has. */
export const CloseHrRequestModal = NiceModal.create<Props>(({ request }) => {
  const modal = useModal();
  const [error, setError] = useState<Failure | null>(null);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setError(null);
    setSaving(true);
    try {
      await $api.hrSuiteRequests.close(request.id);
      modal.resolve(true);
      modal.hide();
    } catch (e) {
      setError(describeError(e, "Request not closed"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalLayout title="Close this request">
      {() => (
        <FlexBox.Column gap={4}>
          <FormError error={error} onClick={() => setError(null)} />
          <p style={{ margin: 0, color: "var(--text)" }}>
            Nothing is switched on or off for {request.company.name}. We email
            everyone who asked that we have looked at the request. They can ask
            again.
          </p>
          <AppButton variant="contained" disabled={saving} onClick={save}>
            Close request
          </AppButton>
        </FlexBox.Column>
      )}
    </ModalLayout>
  );
});
