"use client";

import { type ReactNode, useState, useRef, useEffect } from "react";
import { askAdvisor } from "@/lib/ai/actions";

const QUICK_PROMPTS = [
  { label: "Analisis harga", text: "Analisis harga mobil ini. Apakah sudah sesuai pasar? Berapa harga wajar berdasarkan tahun, km, dan kondisi?" },
  { label: "Tips negosiasi", text: "Berikan tips negosiasi untuk mobil ini. Argument apa yang bisa dipakai untuk menawar?" },
  { label: "Yang harus dicek", text: "Apa saja yang harus saya cek dan tanyakan ke penjual sebelum beli mobil ini? Titik rawan dan dokumen penting." },
  { label: "Bandingkan pasar", text: "Bandingkan mobil ini dengan opsi lain di kelas yang sama. Sebutkan alternatif dan kelebihan/kekurangannya." },
];

type Message = { role: "user" | "ai"; text: string };

/* Minimal markdown → JSX renderer. Handles bold, italic, lists, code, and
 * paragraphs. Renders into ReactNode using dangerouslySetInnerHTML after
 * converting to HTML — keeps the component tree simple. */
function renderMarkdown(text: string): ReactNode {
  // Split into blocks (paragraphs separated by blank lines)
  const blocks = text.split(/\n\n+/);
  const htmlBlocks: string[] = [];

  for (const block of blocks) {
    const lines = block.split("\n");
    let blockHtml = "";

    // Check if this block is a list (all lines start with - or * or \d+.)
    const isBulletList = lines.every((l) => /^[-*] /.test(l));
    const isOrderedList = lines.every((l) => /^\d+\. /.test(l));

    if (isBulletList) {
      const items = lines.map((l) => `<li>${inlineMarkdown(l.replace(/^[-*] /, ""))}</li>`).join("");
      blockHtml = `<ul class='list-disc pl-4 space-y-0.5'>${items}</ul>`;
    } else if (isOrderedList) {
      const items = lines.map((l) => `<li>${inlineMarkdown(l.replace(/^\d+\. /, ""))}</li>`).join("");
      blockHtml = `<ol class='list-decimal pl-4 space-y-0.5'>${items}</ol>`;
    } else {
      // Process each line
      const processed = lines.map((line) => {
        if (/^### /.test(line)) return `<h3 class='font-semibold text-paper mt-2 mb-1'>${inlineMarkdown(line.replace(/^### /, ""))}</h3>`;
        if (/^## /.test(line)) return `<h3 class='font-display font-bold text-paper mt-3 mb-1'>${inlineMarkdown(line.replace(/^## /, ""))}</h3>`;
        return `<p class='mt-1'>${inlineMarkdown(line)}</p>`;
      }).join("");
      blockHtml = processed;
    }
    htmlBlocks.push(blockHtml);
  }

  const html = htmlBlocks.join("");
  return <span dangerouslySetInnerHTML={{ __html: html }} />;
}

function inlineMarkdown(text: string): string {
  return text
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    .replace(/`([^`]+)`/g, "<code class='bg-ink-muted/30 px-1 rounded text-xs font-data'>$1</code>");
}

function getFollowUps(_lastQuestion: string): { label: string; text: string }[] {
  const q = _lastQuestion.toLowerCase();
  if (q.includes("harga") || q.includes("analisis") || q.includes("pasar") || q.includes("banding")) {
    return [
      { label: "Tips negosiasi", text: "Berdasarkan mobil ini, berikan strategi negosiasi yang efektif. Sebutkan angka maksimal yang worth it." },
      { label: "Biaya setelah beli", text: "Berapa estimasi biaya setelah beli mobil ini? Balik nama, pajak, asuransi, servis awal." },
      { label: "Cek kondisi fisik", text: "Apa saja yang harus dicek secara fisik sebelum beli mobil ini? Titik rawan spesifik model ini." },
    ];
  }
  if (q.includes("cek") || q.includes("inspeksi") || q.includes("periksa") || q.includes("titik")) {
    return [
      { label: "Cek surat-surat", text: "Apa saja surat-surat yang harus diperiksa? Bagaimana cara verifikasi keaslian STNK dan BPKB?" },
      { label: "Test drive checklist", text: "Buatkan checklist test drive untuk mobil ini. Apa yang harus diperhatikan saat bawa?" },
      { label: "Biaya perbaikan umum", text: "Apa saja masalah umum model ini dan estimasi biaya perbaikannya?" },
    ];
  }
  if (q.includes("nego") || q.includes("nawar") || q.includes("tawar")) {
    return [
      { label: "Harga maksimal", text: "Berapa harga maksimal yang worth it untuk mobil ini? Tolak kalau di atas angka berapa?" },
      { label: "Kapan harus walk away", text: "Apa red flag yang bikin harus walk away dari deal mobil bekas?" },
      { label: "Alternatif lain", text: "Kalau deal ini gagal, mobil apa yang bisa jadi alternatif di harga yang sama?" },
    ];
  }
  // Default follow-ups
  return [
    { label: "Rekomendasi akhir", text: "Berdasarkan semua data, berikan rekomendasi: beli, nego dulu, atau skip? Jelaskan alasannya." },
    { label: "Biaya kepemilikan", text: "Estimasi biaya kepemilikan mobil ini per tahun: pajak, servis, bensin, asuransi." },
    { label: "Alternatif sekelas", text: "Sebutkan 2-3 mobil alternatif sekelas dengan harga yang mirip. Bandingkan plus-minusnya." },
  ];
}

export function AIChatPanel({
  listingId,
  open,
  onClose,
}: {
  listingId: string;
  open: boolean;
  onClose: () => void;
}) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (!open) return null;

  async function send(question: string) {
    if (!question.trim() || loading) return;
    const q = question.trim();
    setMessages((prev) => [...prev, { role: "user", text: q }]);
    setInput("");
    setLoading(true);
    setMessages((prev) => [...prev, { role: "ai", text: "..." }]);

    const result = await askAdvisor(listingId, q);
    setMessages((prev) => {
      const updated = [...prev];
      const last = updated[updated.length - 1];
      if (last && last.role === "ai") {
        last.text = "text" in result ? result.text : result.error;
      }
      return updated;
    });
    setLoading(false);
  }

  function reset() {
    setMessages([]);
    setInput("");
  }

  const lastUserMsg = [...messages].reverse().find((m) => m.role === "user");
  const followUps = lastUserMsg ? getFollowUps(lastUserMsg.text) : [];

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-ink/60" onClick={onClose}>
      <div
        className="flex h-[85vh] w-full max-w-md flex-col rounded-t-md bg-ink sm:rounded-md sm:h-[560px] shadow-[0_8px_24px_rgba(28,26,24,0.30)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-ink-muted/30 px-4 py-3">
          <h2 className="font-display italic text-base text-paper">AI Advisor</h2>
          <div className="flex items-center gap-1">
            {messages.length > 0 ? (
              <button
                type="button"
                title="Reset chat"
                onClick={reset}
                className="rounded-md p-1 text-steel hover:text-paper focus:outline-none focus-visible:ring-2 focus-visible:ring-paper focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                  <path d="M3 3v5h5" />
                </svg>
              </button>
            ) : null}
            <button onClick={onClose} className="rounded-md p-1 text-steel hover:text-paper focus:outline-none focus-visible:ring-2 focus-visible:ring-paper focus-visible:ring-offset-2 focus-visible:ring-offset-ink">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 space-y-3 overflow-y-auto px-4 py-3 bg-ink text-paper">
          {messages.length === 0 ? (
            <div className="space-y-3 py-4">
              <p className="text-sm text-steel">Tanya apa saja tentang mobil ini:</p>
              <div className="flex flex-wrap gap-2">
                {QUICK_PROMPTS.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    disabled={loading}
                    onClick={() => send(p.text)}
                    className="rounded-full border border-border px-3 py-1.5 text-xs font-medium text-steel hover:text-paper hover:border-paper disabled:opacity-50"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((m, i) => {
              const isLast = i === messages.length - 1;
              const isAI = m.role === "ai";
              const isPlaceholder = m.text === "...";

              return (
                <div key={i}>
                  <div className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                    <div
                      className={`max-w-[85%] rounded-md px-3 py-2 text-sm ${
                        m.role === "user"
                          ? "bg-clay text-paper"
                          : isPlaceholder
                            ? "bg-ink-muted/40 text-steel"
                            : "bg-ink-muted/40 text-paper"
                      }`}
                    >
                      {isPlaceholder ? (
                        <span className="inline-flex gap-1">
                          <span className="animate-bounce">.</span>
                          <span className="animate-bounce" style={{ animationDelay: "0.1s" }}>.</span>
                          <span className="animate-bounce" style={{ animationDelay: "0.2s" }}>.</span>
                        </span>
                      ) : isAI ? (
                        <div className="ai-markdown text-sm">{renderMarkdown(m.text)}</div>
                      ) : (
                        m.text
                      )}
                    </div>
                  </div>

                  {/* Follow-up chips after last AI response */}
                  {isLast && isAI && !isPlaceholder && !loading ? (
                    <div className="mt-2 flex flex-wrap gap-1.5 pl-1">
                      {followUps.map((f) => (
                        <button
                          key={f.label}
                          type="button"
                          onClick={() => send(f.text)}
                          className="rounded-full border border-border bg-ink px-2.5 py-1 text-[11px] font-medium text-steel hover:text-paper hover:border-paper focus:outline-none focus-visible:ring-2 focus-visible:ring-paper"
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
              );
            })
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="border-t border-ink-muted/30 p-3">
          <form
            onSubmit={(e) => { e.preventDefault(); send(input); }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Tanyakan tentang mobil ini…"
              disabled={loading}
              className="flex-1 bg-ink-muted/20 border-b-2 border-ink-muted/40 px-3 py-2 text-sm text-paper placeholder:text-steel focus:outline-none focus:border-paper disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="inline-flex items-center justify-center rounded-md bg-clay px-3 py-2 text-sm font-semibold text-paper hover:brightness-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-paper focus-visible:ring-offset-2 focus-visible:ring-offset-ink disabled:opacity-50"
            >
              Kirim
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
