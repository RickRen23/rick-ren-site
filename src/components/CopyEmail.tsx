"use client";

import { useState } from "react";
import { CheckIcon, CopyIcon } from "./Icons";

export default function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);

  const copy = async () => {
    setFailed(false);
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      try {
        const input = document.createElement("textarea");
        input.value = email;
        input.style.position = "fixed";
        input.style.opacity = "0";
        document.body.appendChild(input);
        input.select();
        document.execCommand("copy");
        input.remove();
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2200);
      } catch {
        setFailed(true);
      }
    }
  };

  return (
    <div className="copy-email">
      <button type="button" className="button button-quiet" onClick={copy}>
        {copied ? <CheckIcon width={16} height={16} /> : <CopyIcon width={16} height={16} />}
        {copied ? "Copied" : "Copy email"}
      </button>
      <span className="copy-status" role="status" aria-live="polite">
        {copied ? "Email copied to clipboard." : failed ? "Select the address and copy it manually." : ""}
      </span>
    </div>
  );
}
