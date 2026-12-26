import { config } from "../helpers/config";

export type Look = "legacy" | "modern";

const KEY = "sparkpay-look";

/** The look picked in this browser. Legacy unless the tabs are switched on. */
export const currentLook = (): Look => {
  if (!config().lookTabs) return "legacy";
  try {
    return window.localStorage.getItem(KEY) === "modern" ? "modern" : "legacy";
  } catch {
    // storage is blocked
    return "legacy";
  }
};

export const saveLook = (look: Look) => {
  try {
    window.localStorage.setItem(KEY, look);
  } catch {
    // storage is blocked: the look stays as it is
  }
};

/** modern.css and modern-tokens.css apply only while this is on the page. */
export const applyLook = () =>
  document.documentElement.setAttribute("data-look", currentLook());
