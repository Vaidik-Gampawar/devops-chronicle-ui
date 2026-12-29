import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import ErrorBoundary from "./components/chronicle/ErrorBoundary";
import "./index.css";
import "./styles/themes.css";

createRoot(document.getElementById("root")!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>,
);
