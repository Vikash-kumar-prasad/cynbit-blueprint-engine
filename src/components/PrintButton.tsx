"use client";

import { Printer, Check, Copy } from "lucide-react";
import { useState } from "react";

export function PrintActions({ referenceCode }: { referenceCode: string }) {
  const [copied, setCopied] = useState(false);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API may be unavailable in non-HTTPS contexts
    }
  }

  return (
    <div className="no-print flex flex-wrap items-center gap-2.5">
      <button
        type="button"
        onClick={copyLink}
        className="inline-flex items-center gap-1.5 rounded-full border border-outline bg-surface-lowest px-4 py-2 text-xs font-bold text-ink hover:border-primary hover:text-primary"
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            Link Copied
          </>
        ) : (
          <>
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            Copy Share URL
          </>
        )}
      </button>
      <button
        type="button"
        onClick={() => window.print()}
        className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-bold text-white hover:bg-primary-container"
        aria-label={`Print or save PDF for blueprint ${referenceCode}`}
      >
        <Printer className="h-3.5 w-3.5" aria-hidden="true" />
        Print / Save PDF
      </button>
    </div>
  );
}
