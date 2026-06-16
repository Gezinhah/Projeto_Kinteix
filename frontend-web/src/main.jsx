import React from "react";
import ReactDOM from "react-dom/client";

function App() {
  return React.createElement(
    "main",
    { style: { fontFamily: "Arial, sans-serif", padding: "32px" } },
    React.createElement("h1", null, "KINETIX"),
    React.createElement("p", null, "Painel web em construcao.")
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(
  React.createElement(React.StrictMode, null, React.createElement(App))
);
