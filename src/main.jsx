/*! Azwaj | Copyright (c) 2026 Alingo Developers | Proprietary License */
import React from "react";
import ReactDOM from "react-dom/client";
import "./services/i18n.js";
import App from "./App.jsx";
import "./index.css";
import { UserProvider } from "./context/UserContext";
import { SearchProvider } from "./context/SearchContext";

function renderCrash(title, detail) {
  const root = document.getElementById("root");
  if (!root) return;
  root.innerHTML = `<pre style="white-space:pre-wrap;padding:16px;color:#fecaca;background:#450a0a;font-family:monospace;font-size:12px;">${title}\n\n${detail}</pre>`;
}

window.addEventListener("error", (e) => {
  renderCrash("Window Error", e.error?.stack || e.message || String(e));
});
window.addEventListener("unhandledrejection", (e) => {
  renderCrash("Unhandled Promise Rejection", e.reason?.stack || String(e.reason));
});

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  render() {
    if (this.state.error) {
      return React.createElement(
        "pre",
        {
          style: {
            whiteSpace: "pre-wrap",
            padding: "16px",
            color: "#fecaca",
            background: "#450a0a",
            fontFamily: "monospace",
            fontSize: "12px",
          },
        },
        `React ErrorBoundary:\n\n${this.state.error.stack || this.state.error.message}`
      );
    }
    return this.props.children;
  }
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ErrorBoundary>
      <UserProvider>
        <SearchProvider>
          <App />
        </SearchProvider>
      </UserProvider>
    </ErrorBoundary>
  </React.StrictMode>
);
