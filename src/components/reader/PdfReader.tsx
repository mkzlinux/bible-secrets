"use client";
import { useEffect, useRef, useState } from "react";

interface PdfReaderProps {
  src: string;
  title: string;
}

type Status = { state: "loading" } | { state: "ready"; pages: number } | { state: "error"; message: string };

const MAX_PIXEL_RATIO = 2;

/**
 * Renders a PDF page-by-page onto canvases with pdf.js, so it works on phones
 * (mobile browsers can't display PDFs inside an iframe reliably).
 */
export function PdfReader({ src, title }: PdfReaderProps) {
  const container = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<Status>({ state: "loading" });

  useEffect(() => {
    let cancelled = false;
    const host = container.current;
    if (!host) return;

    async function render(target: HTMLDivElement) {
      const pdfjs = await import("pdfjs-dist");
      pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();
      const res = await fetch(src);
      if (!res.ok) {
        const body = (await res.json().catch(() => null)) as { error?: string } | null;
        throw new Error(body?.error ?? "This teaching couldn't be loaded.");
      }
      const doc = await pdfjs.getDocument({ data: new Uint8Array(await res.arrayBuffer()) }).promise;
      if (cancelled) return;
      setStatus({ state: "ready", pages: doc.numPages });
      target.replaceChildren();
      const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
      for (let n = 1; n <= doc.numPages && !cancelled; n++) {
        const page = await doc.getPage(n);
        const base = page.getViewport({ scale: 1 });
        const viewport = page.getViewport({ scale: (target.clientWidth / base.width) * ratio });
        const canvas = document.createElement("canvas");
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        canvas.style.width = "100%";
        canvas.style.height = "auto";
        canvas.className = "mb-3 rounded-md bg-white shadow-lg";
        canvas.setAttribute("role", "img");
        canvas.setAttribute("aria-label", `${title}, page ${n}`);
        target.appendChild(canvas);
        await page.render({ canvas, viewport }).promise;
      }
    }

    render(host).catch((err: unknown) => {
      if (!cancelled) setStatus({ state: "error", message: err instanceof Error ? err.message : "Couldn't open this PDF." });
    });
    return () => {
      cancelled = true;
    };
  }, [src, title]);

  return (
    <div>
      {status.state === "loading" && (
        <div className="space-y-3" aria-live="polite">
          <p className="text-sm text-muted">Opening teaching…</p>
          <div className="aspect-[1/1.3] w-full animate-pulse rounded-md bg-card" />
        </div>
      )}
      {status.state === "error" && (
        <p role="alert" className="rounded-xl border border-danger/40 bg-danger/10 p-4 text-sm">
          {status.message}
        </p>
      )}
      {status.state === "ready" && <p className="mb-3 text-xs text-muted">{status.pages} pages</p>}
      <div ref={container} />
    </div>
  );
}
