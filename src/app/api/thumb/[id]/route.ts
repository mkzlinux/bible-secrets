import { NextResponse, type NextRequest } from "next/server";
import { isPosterId } from "@/lib/content/catalog";
import { driveConfigured, fetchThumbnail } from "@/lib/drive/client";

export const runtime = "nodejs";

/** Poster art: a series cover image, or Drive's thumbnail of a series' first page. */
export async function GET(_req: NextRequest, ctx: { params: Promise<{ id: string }> }): Promise<Response> {
  const { id } = await ctx.params;
  if (!driveConfigured() || !(await isPosterId(id))) return new NextResponse(null, { status: 404 });
  try {
    const img = await fetchThumbnail(id);
    if (!img) return new NextResponse(null, { status: 404 });
    return new Response(img.body, {
      headers: {
        "Content-Type": img.headers.get("Content-Type") ?? "image/jpeg",
        "Cache-Control": "public, max-age=86400, s-maxage=604800",
      },
    });
  } catch {
    return new NextResponse(null, { status: 404 });
  }
}
