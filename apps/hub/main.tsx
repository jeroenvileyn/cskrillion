import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@core/styles.css";
import "@core/kit.css";
import { Hub } from "./Hub";
import "./hub.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Hub />
  </StrictMode>
);
