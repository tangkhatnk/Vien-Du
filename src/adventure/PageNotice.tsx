import { useEffect, useRef, useState } from "react";
import { CloseIcon } from "./icons";

/** Long enough to read the notice once, never shorter than 5s or longer than 15s. */
export function noticeDuration(message: string): number {
  return Math.min(15000, Math.max(5000, message.length * 80));
}

// A confirmation or hint for the action the learner just took. It sits in the
// fixed page-status strip so it stays in view wherever the page is scrolled,
// closes on request, and fades out after a reading-length pause that holds
// while the pointer or keyboard focus is on it.
export function PageNotice({ message, onDismiss }: { message: string; onDismiss: () => void }) {
  const [held, setHeld] = useState(false);
  const dismiss = useRef(onDismiss);
  dismiss.current = onDismiss;
  useEffect(() => {
    if (held) return;
    const timer = setTimeout(() => dismiss.current(), noticeDuration(message));
    return () => clearTimeout(timer);
  }, [message, held]);
  return <div className="message" role="status"
    onPointerEnter={() => setHeld(true)} onPointerLeave={() => setHeld(false)}
    onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
    <span>{message}</span>
    <button type="button" aria-label="Đóng thông báo" onClick={onDismiss}><CloseIcon /></button>
  </div>;
}
