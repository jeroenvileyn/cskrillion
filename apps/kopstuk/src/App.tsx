import { Editor } from "./components/Editor";
import { Home } from "./components/Home";
import { Host } from "./components/Host";
import { Screen } from "./components/Screen";
import { useRoute } from "./route";

export function App() {
  switch (useRoute()) {
    case "master":
      return <Host />;
    case "scherm":
      return <Screen />;
    case "editor":
      return <Editor />;
    case "home":
      return <Home />;
  }
}
