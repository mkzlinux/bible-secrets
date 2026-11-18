"use client";
import type { FormEvent, ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";

interface SearchBarProps {
  label: string;
  placeholder: string;
  defaultValue?: string;
  loading: boolean;
  onSubmit: (value: string) => void;
  examples?: string[];
  children?: ReactNode;
}

/** Labelled search input with example chips; extra controls go in children. */
export function SearchBar({ label, placeholder, defaultValue, loading, onSubmit, examples, children }: SearchBarProps) {
  function handle(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const value = String(new FormData(e.currentTarget).get("q") ?? "").trim();
    if (value) onSubmit(value);
  }
  return (
    <form onSubmit={handle} className="space-y-3">
      <label className="block">
        <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted">{label}</span>
        <div className="flex gap-2">
          <input
            name="q"
            defaultValue={defaultValue}
            placeholder={placeholder}
            autoComplete="off"
            enterKeyHint="search"
            className="min-w-0 flex-1 rounded-xl border border-line bg-card px-4 py-3 text-base outline-none placeholder:text-muted/60 focus:border-gold"
          />
          <button
            type="submit"
            disabled={loading}
            aria-label="Search"
            className="grid shrink-0 place-items-center rounded-xl bg-gold px-4 text-black transition hover:bg-gold-strong disabled:opacity-60"
          >
            {loading ? <Spinner /> : <Icon name="search" />}
          </button>
        </div>
      </label>
      {children}
      {examples && (
        <div className="flex flex-wrap gap-2 text-xs">
          <span className="py-1 text-muted">Try:</span>
          {examples.map((ex) => (
            <button
              key={ex}
              type="button"
              onClick={() => onSubmit(ex)}
              className="rounded-full border border-line px-3 py-1 text-ink/80 hover:border-gold hover:text-gold-strong"
            >
              {ex}
            </button>
          ))}
        </div>
      )}
    </form>
  );
}

export function Spinner() {
  return <span className="size-5 animate-spin rounded-full border-2 border-black/30 border-t-black" aria-label="Loading" />;
}

export function ErrorNote({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p role="alert" className="rounded-xl border border-danger/40 bg-danger/10 p-3 text-sm">
      {message}
    </p>
  );
}

export function EmptyNote({ children }: { children: ReactNode }) {
  return <p className="rounded-xl border border-dashed border-line p-4 text-sm text-muted">{children}</p>;
}

export function VerseCard({ reference, text, children }: { reference: string; text: string; children?: ReactNode }) {
  return (
    <div className="rounded-xl border border-line bg-card p-4">
      <p className="text-xs font-bold uppercase tracking-wider text-gold">{reference}</p>
      <p className="mt-1 leading-relaxed text-ink/90">{text}</p>
      {children}
    </div>
  );
}
