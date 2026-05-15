import "./styles/index.css";
import "arxatec-ui/styles.css";
import { RouterProvider } from "react-router-dom";
import { createRoot } from "react-dom/client";
import { Core } from "./components/layout";
import router from "./routes";

createRoot(document.getElementById("root")!).render(
  <Core>
    <RouterProvider router={router} />
  </Core>
);
