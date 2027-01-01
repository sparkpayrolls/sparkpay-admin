import { useCallback, useEffect, useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import { $api } from "../../helpers/api/api";
import { describeError, notifyError } from "../../helpers/errors/notify-error";
import { HttpError } from "../../helpers/api/modules/base/http.error";
import { CompanyFeature } from "../../helpers/api/modules/company-features/types";
import { moduleLabel } from "../../helpers/hr-plans/hr-plans";
import { snackbar } from "../../state/reducers/snackbar/snackbar.reducer";

const showMessage = (message: string) =>
  snackbar({
    open: true,
    message,
    anchorOrigin: { vertical: "bottom", horizontal: "center" },
  });

export const useCompanyFeaturesPageContext = () => {
  const { companyId = "" } = useParams();
  const location = useLocation();
  const companyName =
    (location.state as { companyName?: string } | null)?.companyName ||
    companyId;
  const [features, setFeatures] = useState<CompanyFeature[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await $api.companyFeatures.list(companyId);
      setFeatures(data);
    } catch (e) {
      setError(
        (e as HttpError)?.status === 404
          ? "We could not find this company."
          : describeError(e, "Feature switches not loaded").message
      );
    } finally {
      setLoading(false);
    }
  }, [companyId]);

  useEffect(() => {
    load();
  }, [load]);

  const toggle = async (feature: CompanyFeature) => {
    const enabled = !feature.enabled;
    setSaving(feature.feature);
    try {
      const { data } = await $api.companyFeatures.set(
        companyId,
        feature.feature,
        { enabled }
      );
      setFeatures((current) =>
        current.map((item) => (item.feature === data.feature ? data : item))
      );
      showMessage(
        `${moduleLabel(feature.feature)} is now ${
          enabled ? "on" : "off"
        } for ${companyName}`
      );
    } catch (e) {
      notifyError(e, "Change not saved");
    } finally {
      setSaving(null);
    }
  };

  return {
    companyId,
    companyName,
    features,
    loading,
    saving,
    error,
    toggle,
    refresh: load,
  };
};
