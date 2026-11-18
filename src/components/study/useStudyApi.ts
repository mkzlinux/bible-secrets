"use client";
import { useCallback, useRef, useState } from "react";

interface ApiEnvelope<T> {
  success: boolean;
  data: T | null;
  error: string | null;
}

export interface StudyRequest<T> {
  data: T | null;
  error: string | null;
  loading: boolean;
  run: (params: Record<string, string>) => Promise<void>;
}

/** Calls /api/study/{tool}; cancels the previous request when a new one starts. */
export function useStudyApi<T>(tool: string): StudyRequest<T> {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const inflight = useRef<AbortController | null>(null);

  const run = useCallback(
    async (params: Record<string, string>) => {
      inflight.current?.abort();
      const controller = new AbortController();
      inflight.current = controller;
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/study/${tool}?${new URLSearchParams(params)}`, { signal: controller.signal });
        const body = (await res.json()) as ApiEnvelope<T>;
        if (!body.success) {
          setData(null);
          setError(body.error ?? "Something went wrong.");
        } else {
          setData(body.data);
        }
      } catch (err: unknown) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError("Network error — check your connection and try again.");
      } finally {
        if (inflight.current === controller) setLoading(false);
      }
    },
    [tool],
  );

  return { data, error, loading, run };
}
