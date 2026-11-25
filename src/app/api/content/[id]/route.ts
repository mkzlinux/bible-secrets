import { NextResponse, type NextRequest } from "next/server";
import { canRead } from "@/lib/content/access";
import { findItem } from "@/lib/content/catalog";
import { downloadFile, driveConfigured, DriveError } from "@/lib/drive/client";
import { getCurrentUser } from "@/lib/supabase/server";

export const runtime = "nodejs";

/**
 * Streams a teaching PDF from Google Drive to the in-site reader.
 * Access is enforced here (not just in the UI): only catalog files, and only
 * the free preview items unless the visitor is signed in.
 */
/** ASCII-safe filename for Content-Disposition. */
function downloadName(title: string): string {
  return `${title.replace(/[^\w\s.-]/g, "").trim().replace(/\s+/g, "-").slice(0, 80) || "teaching"}.pdf`;
}

export async function GET(req: NextRequest, ctx: { params: Promise<{ id: string }> }): Promise<Response> {
  const { id } = await ctx.params;
  const download = req.nextUrl.searchParams.get("download") === "1";
  const found = await findItem(id);
  if (!found || found.item.kind !== "pdf") return NextResponse.json({ error: "Not found" }, { status: 404 });

  const user = await getCurrentUser();
  if (!canRead(found.item, Boolean(user))) {
    return NextResponse.json({ error: "Sign in to read this teaching." }, { status: 401 });
  }
  if (!driveConfigured()) {
    return NextResponse.json({ error: "Google Drive is not connected yet." }, { status: 503 });
  }

  try {
    const file = await downloadFile(id);
    return new Response(file.body, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": download ? `attachment; filename="${downloadName(found.item.title)}"` : "inline",
        "Cache-Control": user ? "private, max-age=3600" : "public, max-age=3600, s-maxage=86400",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (err: unknown) {
    const status = err instanceof DriveError && err.status === 404 ? 404 : 502;
    return NextResponse.json({ error: "Couldn't load this teaching from Google Drive." }, { status });
  }
}
