import { useState } from "react";
import {
  CompanyHrRequest,
  HrAddon,
  HrFeatureState,
  HrPrice,
} from "../../helpers/api/modules/hr-charges/types";
import { HrFeatureDecision } from "../../helpers/api/modules/hr-suite-requests/types";
import {
  draftOf,
  monthlyCost,
  PriceDraft,
  readPrice,
} from "../../helpers/hr-charges/hr-charges";

type Edit = { on?: boolean; draft?: PriceDraft };
type RowError = { choice?: string; price?: string };

export type DecisionRow = {
  state: HrFeatureState;
  /** undefined until staff choose */
  on: boolean | undefined;
  draft: PriceDraft;
  /** The price typed, or null while it is not one. */
  price: HrPrice | null;
  /** What it costs already, when it was added before but is switched off. */
  addon: HrAddon | undefined;
  /** On in between, and paid for: nothing is left to decide. */
  isSettled: boolean;
  error: RowError;
};

/**
 * What staff are deciding. Only what they touched is kept, on top of what the
 * server last sent, so a reload brings new features and keeps their typing.
 */
export const useDecision = (view: CompanyHrRequest | null) => {
  const [edits, setEdits] = useState<Record<string, Edit>>({});
  const [errors, setErrors] = useState<Record<string, RowError>>({});
  const request = view?.request?.status === "waiting" ? view.request : null;

  const rows: DecisionRow[] = (request?.features ?? []).map((feature) => {
    const state = view?.features.find((one) => one.feature === feature) ?? {
      feature,
      isOn: false,
      inPlan: false,
      asked: true,
      needs: [],
      price: null,
    };
    const edit = edits[feature] ?? {};
    const draft = edit.draft ?? draftOf(state.price);
    const read = readPrice(draft);
    const addon = view?.addons.find(
      (one) => one.feature === feature && one.status === "active"
    );
    const isSettled = state.isOn && (state.inPlan || !!addon);

    return {
      state,
      on: isSettled || edit.on,
      draft,
      price: "price" in read ? read.price : null,
      addon,
      isSettled,
      error: errors[feature] ?? {},
    };
  });

  const change = (feature: string, edit: Edit) => {
    setEdits((all) => ({ ...all, [feature]: { ...all[feature], ...edit } }));
    setErrors((all) => ({ ...all, [feature]: {} }));
  };

  /** The answers to send, or null when something is still missing. */
  const check = (): HrFeatureDecision[] | null => {
    const found: Record<string, RowError> = {};
    const answers = rows.map(({ state, on, draft, price, addon, isSettled }) => {
      const { feature } = state;
      if (on === undefined) {
        found[feature] = { choice: "Choose Switch on or Not now." };
      }
      if (!on) return { feature, on: false };
      // The plan, or the price agreed before, already covers it. This keeps a
      // feature that is on already: "off" would end one a stopped save added.
      if (state.inPlan || addon) return { feature, on: true };
      if (!price) {
        const read = readPrice(draft);
        found[feature] = { price: "error" in read ? read.error : undefined };
      }

      return { feature, on: true, ...price };
    });
    setErrors(found);

    return Object.keys(found).length ? null : answers;
  };

  const chosen = rows.filter(({ on }) => on);

  return {
    request,
    rows,
    switchingOn: chosen.map(({ state }) => state.feature),
    totalKobo: chosen.reduce(
      (sum, { state, addon, price }) =>
        sum +
        (price && !state.inPlan && !addon
          ? monthlyCost(price, view?.activeEmployees ?? 0)
          : 0),
      0
    ),
    choose: (feature: string, on: boolean) => change(feature, { on }),
    setPrice: (feature: string, draft: PriceDraft) =>
      change(feature, { draft }),
    check,
    reset: () => {
      setEdits({});
      setErrors({});
    },
  };
};
