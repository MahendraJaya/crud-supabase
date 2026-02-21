import { StrictMode} from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import Auth from "./auth.tsx";



createRoot(document.getElementById("root")!).render(
  
  <StrictMode>
    <div className="bg-black min-h-screen min-w-screen flex flex-col items-center justify-center p-4  text-white">
      <App />
      <Auth />
    </div>
  </StrictMode>,
);
