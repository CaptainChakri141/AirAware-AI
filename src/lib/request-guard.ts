import type { NextRequest } from "next/server";

export async function parseJsonWithSizeLimit(
  request: NextRequest,
  maxBytes = 65_536
): Promise<{ ok: true; data: unknown } | { ok: false; status: number; error: string }> {
  const contentLength = request.headers.get("content-length");
  if (contentLength && Number(contentLength) > maxBytes) {
    return {
      ok: false,
      status: 413,
      error: "Request payload exceeds maximum allowed size.",
    };
  }

  const rawText = await request.text();
  if (Buffer.byteLength(rawText, "utf8") > maxBytes) {
    return {
      ok: false,
      status: 413,
      error: "Request payload exceeds maximum allowed size.",
    };
  }

  try {
    return { ok: true, data: JSON.parse(rawText) };
  } catch {
    return {
      ok: false,
      status: 400,
      error: "Malformed JSON request body.",
    };
  }
}
