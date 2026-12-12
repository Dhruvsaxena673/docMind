import { useEffect, useState } from "react";

export function WakeUpNotice() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timerId = setTimeout(() => setVisible(true), 4000);
    return () => clearTimeout(timerId);
  }, []);

  if (!visible) return null;

  return (
    <p className="mt-3 max-w-xs text-center text-sm text-slate-500">
      Waking up the server. It sleeps when idle on free hosting, so the first load
      can take up to a minute.
    </p>
  );
}