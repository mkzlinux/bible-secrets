"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AnagramTool, ElsTool } from "./CodeTools";
import { DictionaryTool, SearchTool, StrongsTool } from "./LookupTools";
import { PassageTool } from "./PassageTool";

const TOOLS = [
  { id: "passage", label: "Read & Cross-refs" },
  { id: "search", label: "Search" },
  { id: "strongs", label: "Strong's" },
  { id: "dictionary", label: "Dictionary" },
  { id: "els", label: "Bible Codes" },
  { id: "anagram", label: "Anagrams" },
] as const;

type ToolId = (typeof TOOLS)[number]["id"];

function isTool(v: string | null): v is ToolId {
  return TOOLS.some((t) => t.id === v);
}

/** Tabbed study workspace; the active tool and query live in the URL so they can be shared. */
export function StudyApp() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const raw = params.get("tool");
  const tool: ToolId = isTool(raw) ? raw : "passage";
  const q = params.get("q") ?? undefined;

  function select(id: ToolId) {
    router.replace(`${pathname}?tool=${id}`, { scroll: false });
  }

  return (
    <div>
      <div role="tablist" aria-label="Study tools" className="-mx-4 mb-6 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0">
        {TOOLS.map((t) => (
          <button
            key={t.id}
            role="tab"
            type="button"
            aria-selected={tool === t.id}
            onClick={() => select(t.id)}
            className={`shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition ${
              tool === t.id ? "border-gold bg-gold text-black" : "border-line bg-card text-ink/80 hover:border-gold/50"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div role="tabpanel">
        {tool === "passage" && <PassageTool initial={q} />}
        {tool === "search" && <SearchTool initial={q} />}
        {tool === "strongs" && <StrongsTool initial={q} />}
        {tool === "dictionary" && <DictionaryTool initial={q} />}
        {tool === "els" && <ElsTool />}
        {tool === "anagram" && <AnagramTool />}
      </div>
    </div>
  );
}
