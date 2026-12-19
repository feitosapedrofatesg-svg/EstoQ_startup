import { createRoot } from "react-dom/client";
import "@fontsource/poppins/latin-400.css";
import "@fontsource/poppins/latin-500.css";
import "@fontsource/poppins/latin-600.css";
import "./styles.css";
import "./responsividade/index.css";
import "./temas.css";
import { registrarServiceWorker } from "./lib/pwa";
import { App } from "./App";

registrarServiceWorker();
createRoot(document.getElementById("root")!).render(<App />);
