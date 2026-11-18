import { NextResponse, type NextRequest } from "next/server";
import { formatReference, parseReference } from "@/lib/bible/books";
import {
  getCrossReferences,
  getPassage,
  letterStreamFor,
  kjvVocabulary,
  lookupDictionary,
  lookupStrongs,
  resolveScope,
  searchText,
} from "@/lib/bible/data";
import { ElsTooBroadError, matrixAround, searchEls } from "@/lib/study/els";
import { findAnagrams } from "@/lib/study/anagram";

export const runtime = "nodejs";

interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  error: string | null;
}

const MAX_QUERY_LENGTH = 120;
const MAX_ELS_SKIP = 5000;
const MAX_ELS_TERM = 20;

function ok<T>(data: T): NextResponse<ApiResponse<T>> {
  return NextResponse.json(
    { success: true, data, error: null },
    { headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400" } },
  );
}

function fail(error: string, status = 400): NextResponse<ApiResponse<null>> {
  return NextResponse.json({ success: false, data: null, error }, { status });
}

function param(req: NextRequest, name: string): string {
  return (req.nextUrl.searchParams.get(name) ?? "").slice(0, MAX_QUERY_LENGTH).trim();
}

type Handler = (req: NextRequest) => NextResponse;

const handlers: Record<string, Handler> = {
  passage(req) {
    const ref = parseReference(param(req, "ref"));
    if (!ref) return fail("Couldn't read that reference. Try something like “John 3:16” or “Psalm 23”.");
    const verses = getPassage(ref);
    if (!verses.length) return fail("That passage doesn't exist in the KJV.", 404);
    return ok({ reference: formatReference(ref), ref, verses });
  },

  xrefs(req) {
    const ref = parseReference(param(req, "ref"));
    if (!ref || ref.verseStart === undefined) return fail("Give a single verse, e.g. “Genesis 1:1”.");
    const [verse] = getPassage({ ...ref, verseEnd: ref.verseStart });
    if (!verse) return fail("That verse doesn't exist in the KJV.", 404);
    const refs = getCrossReferences(ref.book, ref.chapter, ref.verseStart).map((x) => ({
      reference: formatReference(x.ref),
      text: x.text,
    }));
    return ok({ reference: formatReference({ ...ref, verseEnd: ref.verseStart }), verse, refs });
  },

  search(req) {
    const q = param(req, "q");
    if (q.length < 2) return fail("Type at least 2 characters.");
    const { total, verses } = searchText(q);
    return ok({
      total,
      verses: verses.map((v) => ({ ...v, reference: formatReference({ ...v, verseStart: v.verse }) })),
    });
  },

  strongs(req) {
    const q = param(req, "q");
    if (!q) return fail("Enter a Strong's number (H430, G26) or an English word.");
    return ok(lookupStrongs(q));
  },

  dictionary(req) {
    const q = param(req, "q");
    if (!q) return fail("Enter a word to look up.");
    return ok(lookupDictionary(q));
  },

  anagram(req) {
    const q = param(req, "q");
    if (!/[a-z]/i.test(q)) return fail("Enter a word or name.");
    if (q.replace(/[^a-z]/gi, "").length > 20) return fail("Use 20 letters or fewer.");
    return ok(findAnagrams(q, kjvVocabulary()));
  },

  els(req) {
    const term = param(req, "term").replace(/[^a-z]/gi, "");
    if (term.length < 2 || term.length > MAX_ELS_TERM) return fail(`Search term must be 2–${MAX_ELS_TERM} letters.`);
    const minSkip = Number(param(req, "min") || 2);
    const maxSkip = Number(param(req, "max") || 100);
    const validRange =
      Number.isInteger(minSkip) && Number.isInteger(maxSkip) && minSkip >= 1 && maxSkip >= minSkip && maxSkip <= MAX_ELS_SKIP;
    if (!validRange) return fail(`Skip range must be whole numbers between 1 and ${MAX_ELS_SKIP}.`);
    const range = resolveScope(param(req, "scope") || "torah");
    if (!range) return fail("Unknown scope.");
    const { stream, verses } = letterStreamFor(range.from, range.to);
    try {
      const matches = searchEls(stream, term, { minSkip, maxSkip, maxResults: 100 });
      return ok({
        term: term.toUpperCase(),
        letterCount: stream.letters.length,
        matches: matches.map((m) => ({
          skip: m.skip,
          positions: m.positions,
          verses: m.verses.map((i) => {
            const v = verses[i];
            return { reference: formatReference({ ...v, verseStart: v.verse }), text: v.text };
          }),
          matrix: matrixAround(stream, m),
        })),
      });
    } catch (err: unknown) {
      if (err instanceof ElsTooBroadError) return fail(err.message, 422);
      throw err;
    }
  },
};

export async function GET(req: NextRequest, ctx: { params: Promise<{ tool: string }> }): Promise<NextResponse> {
  const { tool } = await ctx.params;
  const handler = Object.hasOwn(handlers, tool) ? handlers[tool] : undefined;
  if (!handler) return fail("Unknown study tool.", 404);
  return handler(req);
}
