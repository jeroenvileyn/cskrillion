import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@core/styles.css";
import { App } from "./App";
import "./styles/base.css";
import "./styles/screen.css";
import "./styles/host.css";
import "./styles/editor.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
