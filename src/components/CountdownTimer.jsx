import { useEffect, useRef, useState } from "react";
import { parseUtc } from "../utils/dates";

function remainingSeconds(deadlineAt) {
  return Math.max(0, Math.floor((parseUtc(deadlineAt).getTime() - Date.now()) / 1000));
}

function formatDuration(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export default function CountdownTimer({ deadlineAt, onExpire }) {
  const [seconds, setSeconds] = useState(() => remainingSeconds(deadlineAt));
  const expiredRef = useRef(false);

  useEffect(() => {
    expiredRef.current = false;
    setSeconds(remainingSeconds(deadlineAt));

    const interval = setInterval(() => {
      const remaining = remainingSeconds(deadlineAt);
      setSeconds(remaining);
      if (remaining <= 0 && !expiredRef.current) {
        expiredRef.current = true;
        onExpire?.();
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [deadlineAt, onExpire]);

  const isLow = seconds <= 60;

  return (
    <span className={`badge ${isLow ? "bg-danger" : "bg-secondary"}`}>
      <i className="bi bi-stopwatch me-1" />
      {formatDuration(seconds)}
    </span>
  );
}
