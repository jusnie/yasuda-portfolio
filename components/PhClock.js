"use client";
import { useEffect, useState } from "react";

export default function PhClock() {
  const [time, setTime] = useState("");

  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-PH", {
      timeZone: "Asia/Manila",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    });
    const update = () => setTime(fmt.format(new Date()));
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="hero__meta" aria-label="Philippine Standard Time">
      <i className="hero__dot" aria-hidden="true" />
      <span>PH</span>
      <span className="hero__sep" aria-hidden="true" />
      <time>{time || "--:--:--"}</time>
    </div>
  );
}
