"use client";

import { useState } from "react";

export default function CopyButton({ value, label }: { value: string; label: string }) {
  const [message, setMessage] = useState("");
  return (
    <button type="button" className="copy-button" aria-label={`Copy ${label}`}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setMessage("Copied");
        } catch {
          setMessage("Select the text to copy it");
        }
        setTimeout(() => setMessage(""), 2500);
      }}>
      <span role="status">{message || "Copy"}</span>
    </button>
  );
}
