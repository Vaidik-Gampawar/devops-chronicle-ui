import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import ErrorBoundary from "./components/chronicle/ErrorBoundary";
import "./index.css";
import "./styles/themes.css";
import "./styles/swiss.css";
import "./styles/toolkit.css";
import "./styles/seo.css";

const root = document.getElementById("root")!;
if (document.getElementById("entry-screen")) root.setAttribute("inert", "");
createRoot(root).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>,
);
