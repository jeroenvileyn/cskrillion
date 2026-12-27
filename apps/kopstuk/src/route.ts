// The pages live behind the # so the site stays static.
import { useSyncExternalStore } from "react";

const ROUTES = ["home", "master", "scherm", "editor"] as const;
export type Route = (typeof ROUTES)[number];

export const href = (route: Route) => `#/${route === "home" ? "" : route}`;

const current = (): Route => ROUTES.find(r => location.hash === href(r)) ?? "home";

function subscribe(onChange: () => void): () => void {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

export const useRoute = () => useSyncExternalStore(subscribe, current);

export const go = (route: Route) => {
  location.hash = href(route);
};

/** Opens the big screen in its own window, or brings it back to the front. */
export const openScreen = () => window.open(href("scherm"), "kopstuk-scherm", "popup,width=1280,height=720")?.focus();
