import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { applyPageStyles } from "./styles/pageStyles";
import "./styles/motion.css";

// Aplica o CSS da rota inicial antes do primeiro render (evita "piscar" sem estilo).
applyPageStyles(window.location.pathname);

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
);
