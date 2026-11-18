import "server-only";
import { GoogleAuth } from "google-auth-library";
import { FOLDER_MIME, type DriveNode } from "@/lib/content/build";

/**
 * Minimal Google Drive v3 client authenticated as a service account.
 * Share the Bible Secrets folder (Viewer) with the service account email.
 */

const API = "https://www.googleapis.com/drive/v3";
const SCOPE = "https://www.googleapis.com/auth/drive.readonly";
const MAX_DEPTH = 3; // root → series → season

export function driveConfigured(): boolean {
  return Boolean(
    process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL &&
      process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY &&
      process.env.GOOGLE_DRIVE_ROOT_FOLDER_ID,
  );
}

let auth: GoogleAuth | null = null;

async function accessToken(): Promise<string> {
  auth ??= new GoogleAuth({
    credentials: {
      client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
      private_key: process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY?.replace(/\\n/g, "\n"),
    },
    scopes: [SCOPE],
  });
  const token = await auth.getAccessToken();
  if (!token) throw new Error("Google Drive: could not obtain an access token");
  return token;
}

export class DriveError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

export async function driveFetch(pathAndQuery: string): Promise<Response> {
  const res = await fetch(`${API}${pathAndQuery}`, {
    headers: { Authorization: `Bearer ${await accessToken()}` },
    cache: "no-store",
  });
  if (!res.ok) throw new DriveError(res.status, `Google Drive request failed (${res.status})`);
  return res;
}

type DriveFile = Omit<DriveNode, "children">;

interface FilesListResponse {
  files: DriveFile[];
  nextPageToken?: string;
}

async function listChildren(folderId: string): Promise<DriveFile[]> {
  const out: DriveFile[] = [];
  let pageToken: string | undefined;
  do {
    const q = encodeURIComponent(`'${folderId.replace(/'/g, "")}' in parents and trashed = false`);
    const fields = encodeURIComponent("nextPageToken, files(id, name, mimeType, modifiedTime, description)");
    const page = pageToken ? `&pageToken=${encodeURIComponent(pageToken)}` : "";
    const res = await driveFetch(
      `/files?q=${q}&fields=${fields}&pageSize=1000&supportsAllDrives=true&includeItemsFromAllDrives=true${page}`,
    );
    const body = (await res.json()) as FilesListResponse;
    out.push(...body.files);
    pageToken = body.nextPageToken;
  } while (pageToken);
  return out;
}

async function walk(node: DriveFile, depth: number): Promise<DriveNode> {
  if (node.mimeType !== FOLDER_MIME || depth >= MAX_DEPTH) return node;
  const children = await listChildren(node.id);
  return { ...node, children: await Promise.all(children.map((c) => walk(c, depth + 1))) };
}

export async function fetchDriveTree(): Promise<DriveNode> {
  const rootId = encodeURIComponent(process.env.GOOGLE_DRIVE_ROOT_FOLDER_ID ?? "");
  const res = await driveFetch(`/files/${rootId}?fields=id,name,mimeType,modifiedTime,description&supportsAllDrives=true`);
  return walk((await res.json()) as DriveFile, 0);
}

/** Raw file bytes (PDF, DOCX, images). */
export async function downloadFile(fileId: string): Promise<Response> {
  return driveFetch(`/files/${encodeURIComponent(fileId)}?alt=media&supportsAllDrives=true`);
}

/** Google Docs export (e.g. text/html). */
export async function exportFile(fileId: string, mimeType: string): Promise<Response> {
  return driveFetch(`/files/${encodeURIComponent(fileId)}/export?mimeType=${encodeURIComponent(mimeType)}`);
}

/** Drive's generated thumbnail (first page of a PDF, an image preview, …). */
export async function fetchThumbnail(fileId: string, size = 600): Promise<Response | null> {
  const meta = await driveFetch(`/files/${encodeURIComponent(fileId)}?fields=thumbnailLink&supportsAllDrives=true`);
  const { thumbnailLink } = (await meta.json()) as { thumbnailLink?: string };
  if (!thumbnailLink) return null;
  const url = thumbnailLink.replace(/=s\d+$/, `=s${size}`);
  const res = await fetch(url, { headers: { Authorization: `Bearer ${await accessToken()}` } });
  return res.ok ? res : null;
}
