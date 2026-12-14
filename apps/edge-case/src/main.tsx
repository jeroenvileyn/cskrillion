import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@core/styles.css"; // first, so the game's own styles win
import { App } from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
