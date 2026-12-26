import React from "react";
import ReactDOM from "react-dom/client";
import { Provider } from "react-redux";
import { persistStore } from "redux-persist";
import { PersistGate } from "redux-persist/integration/react";
import App from "./App";
import "./tokens.css";
import "./index.css";
import "./look/modern-tokens.css";
import "./look/modern.css";
import { applyLook } from "./look/look";
import { LookTabs } from "./look/look-tabs.component";
import reportWebVitals from "./reportWebVitals";
import { store } from "./state/store";
import { AppThemeProvider } from "./theme/theme";

applyLook();

const root = ReactDOM.createRoot(
  document.getElementById("root") as HTMLElement
);

root.render(
  <React.StrictMode>
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistStore(store)}>
        <AppThemeProvider>
          <App />
          <LookTabs />
        </AppThemeProvider>
      </PersistGate>
    </Provider>
  </React.StrictMode>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
