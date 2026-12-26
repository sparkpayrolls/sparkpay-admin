export const config = () => ({
  isDev() {
    return process.env.NODE_ENV !== "production";
  },
  apiUrl: process.env.REACT_APP_API_URL,
  // V-16: Legacy and Modern tabs, on staging only
  lookTabs: process.env.REACT_APP_FEATURE_LOOK_TABS === "true",
});
