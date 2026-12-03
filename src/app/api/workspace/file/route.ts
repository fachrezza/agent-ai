import fs from "node:fs/promises";
import path from "node:path";
import type { NextRequest } from "next/server";
import {
  getOfficeConfig,
  isAuthorized,
  resolveSafeWorkspacePath,
} from "@/lib/office-server";
import type { WorkspaceFileResponse } from "@/types/office";

const MAX_FILE_BYTES = 200 * 1024;

export async function GET(request: NextRequest) {
  if (!isAuthorized(request)) {
    return Response.json(
      { error: "Unauthorized", authRequired: true },
      { status: 401 }
    );
  }

  const relPath = request.nextUrl.searchParams.get("path")?.trim() || "";
  if (!relPath) {
    return Response.json(
      { error: "Missing required query param: path" },
      { status: 400 }
    );
  }

  const { workspacePath } = getOfficeConfig();
  const safePath = resolveSafeWorkspacePath(workspacePath, relPath);
  if (!safePath) {
    return Response.json({ error: "Invalid file path" }, { status: 403 });
  }

  try {
    const stat = await fs.stat(safePath);
    if (!stat.isFile()) {
      return Response.json({ error: "Target is not a file" }, { status: 400 });
    }

    const buffer = await fs.readFile(safePath);
    const truncated = buffer.byteLength > MAX_FILE_BYTES;
    const content = (
      truncated ? buffer.subarray(0, MAX_FILE_BYTES) : buffer
    ).toString("utf8");

    const payload: WorkspaceFileResponse = {
      path: relPath,
      name: path.basename(safePath),
      size: stat.size,
      content,
      truncated,
    };

    return Response.json(payload);
  } catch (err) {
    const code = (err as NodeJS.ErrnoException).code;
    if (code === "ENOENT") {
      return Response.json({ error: "File not found" }, { status: 404 });
    }
    return Response.json({ error: "Failed to read file" }, { status: 500 });
  }
}
