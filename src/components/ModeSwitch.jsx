import { useState } from "react";

export default function ModeSwitch() {
  const [mode, setMode] = useState("Vulnerable");

  return (
    <button
      onClick={() =>
        setMode(mode === "Vulnerable" ? "Secure" : "Vulnerable")
      }
      className={mode === "Vulnerable" ? "vulnerable" : "secure"}
    >
      {mode} Mode
    </button>
  );
}