import NiceModal, { useModal } from "@ebay/nice-modal-react";
import { useState } from "react";
import { AppButton } from "../../components/button.component/button.component";
import { FlexBox } from "../../components/flexbox/flexbox.component";
import { FormError } from "../../components/form-error.component/form-error.component";
import { $api } from "../../helpers/api/api";
import { HrSuiteRequest } from "../../helpers/api/modules/hr-suite-requests/types";
import { describeError, Failure } from "../../helpers/errors/notify-error";
import { ModalLayout } from "../../layouts/modal.layout/modal.layout";

type Props = { request: HrSuiteRequest; answer: "switchOn" | "close" };

const WORDS = {
  switchOn: {
    title: "Switch on the HR Suite",
    text: (company: string) =>
      `Every HR feature goes on for ${company}, for its employees too. We email the person who asked.`,
    button: "Switch on",
    failed: "HR Suite not switched on",
  },
  close: {
    title: "Close this request",
    text: (company: string) =>
      `Nothing changes for ${company}, and nobody is emailed. They can ask again.`,
    button: "Close request",
    failed: "Request not closed",
  },
};

export const AnswerHrRequestModal = NiceModal.create<Props>(
  ({ request, answer }) => {
    const modal = useModal();
    const [error, setError] = useState<Failure | null>(null);
    const [saving, setSaving] = useState(false);
    const words = WORDS[answer];

    const save = async () => {
      setError(null);
      setSaving(true);
      try {
        await $api.hrSuiteRequests[answer](request.id);
        modal.resolve(true);
        modal.hide();
      } catch (e) {
        setError(describeError(e, words.failed));
      } finally {
        setSaving(false);
      }
    };

    return (
      <ModalLayout title={words.title}>
        {() => (
          <FlexBox.Column gap={4}>
            <FormError error={error} onClick={() => setError(null)} />
            <p style={{ margin: 0, color: "var(--text)" }}>
              {words.text(request.company.name)}
            </p>
            <AppButton variant="contained" disabled={saving} onClick={save}>
              {words.button}
            </AppButton>
          </FlexBox.Column>
        )}
      </ModalLayout>
    );
  },
);
