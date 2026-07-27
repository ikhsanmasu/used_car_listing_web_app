"use client";

import { useState, useEffect } from "react";
import { hasAIKey } from "@/lib/ai/actions";
import { AIChatPanel } from "@/components/AIChatPanel";

export function AIButton({ listingId }: { listingId: string }) {
  const [showPanel, setShowPanel] = useState(false);
  const [available, setAvailable] = useState(false);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    hasAIKey().then((ok) => {
      setAvailable(ok);
      setChecked(true);
    });
  }, []);

  // Don't render anything until we've checked — avoids layout flash
  if (!checked || !available) return null;

  return (
    <>
      <button
        type="button"
        title="Tanya AI"
        onClick={() => setShowPanel(true)}
        className="inline-flex items-center justify-center rounded-full border border-clay px-2.5 py-1 text-xs font-medium text-clay hover:bg-clay hover:text-paper transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-offset-2"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-1">
          <path d="M12 2a4 4 0 0 1 4 4v1h2a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h2V6a4 4 0 0 1 4-4z" />
          <path d="M9 18l3-3 3 3M12 15v-6" />
        </svg>
        Tanya AI
      </button>
      <AIChatPanel listingId={listingId} open={showPanel} onClose={() => setShowPanel(false)} />
    </>
  );
}
