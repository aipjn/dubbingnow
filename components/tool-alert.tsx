import { useEffect, useRef } from "react";
import { AlertCircle } from "lucide-react";

export function ToolAlert({ message }: { message: string }) {
  const alert = useRef<HTMLDivElement>(null);
  useEffect(() => {
    alert.current?.scrollIntoView({ behavior: "instant", block: "nearest" });
  }, [message]);
  return (
    <div className="tool-error" ref={alert} role="alert">
      <AlertCircle aria-hidden size={18} />
      <p>{message}</p>
    </div>
  );
}
