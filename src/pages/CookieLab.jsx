import { useState } from "react";

export default function CookieLab() {
  const [time, setTime] = useState("0.2s");

  return (
    <div className="container">
      <h2>🍪 Time-Based SQL Injection (Cookie)</h2>
      <p>Session Token: ******</p>
      <button onClick={() => setTime("3.0s")}>Test Session</button>
      <p>Response Time: {time}</p>
    </div>
  );
}