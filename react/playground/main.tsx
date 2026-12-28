import { createRoot } from "react-dom/client";

import "./index.css";

import { DashboardIllustration } from "../src/illustrations/dashboard/index.js";

// put the component you want to look at here
createRoot(document.getElementById("root")!).render(
  <div className="min-h-screen bg-ground p-10 text-fg">
    <div style={{ width: 600 }}>
      <DashboardIllustration />
    </div>
  </div>,
);
