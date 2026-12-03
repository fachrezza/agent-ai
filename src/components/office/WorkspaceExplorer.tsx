"use client";

import { useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  FileCode2,
  Folder,
  FolderOpen,
  Loader2,
  X,
} from "lucide-react";
import type { WorkspaceFileResponse, WorkspaceNode } from "@/types/office";

interface WorkspaceExplorerProps {
  workspacePath: string;
  files: WorkspaceNode[];
  accessKey: string;
}

export function WorkspaceExplorer({
  workspacePath,
  files,
  accessKey,
}: WorkspaceExplorerProps) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const [loadingFile, setLoadingFile] = useState(false);
  const [preview, setPreview] = useState<WorkspaceFileResponse | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  function toggleDir(dirPath: string) {
    setExpanded((prev) => ({ ...prev, [dirPath]: !prev[dirPath] }));
  }

  async function openFile(filePath: string) {
    setLoadingFile(true);
    setFileError(null);
    try {
      const res = await fetch(
        `/api/workspace/file?path=${encodeURIComponent(filePath)}`,
        {
          headers: accessKey ? { "x-office-key": accessKey } : undefined,
        }
      );
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to read file");
      }
      setPreview(data as WorkspaceFileResponse);
    } catch (err) {
      setFileError(err instanceof Error ? err.message : "Failed to read file");
    } finally {
      setLoadingFile(false);
    }
  }

  function renderNodes(nodes: WorkspaceNode[], depth = 0) {
    return nodes.map((node) => {
      if (node.type === "directory") {
        const isOpen = Boolean(expanded[node.path]);
        return (
          <div key={node.path}>
            <button
              type="button"
              onClick={() => toggleDir(node.path)}
              style={{ paddingLeft: `${depth * 14 + 8}px` }}
              className="flex w-full items-center gap-1.5 rounded-lg py-1.5 pr-2 text-left text-xs text-slate-300 hover:bg-slate-800/70"
            >
              {isOpen ? (
                <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-500" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-500" />
              )}
              {isOpen ? (
                <FolderOpen className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
              ) : (
                <Folder className="h-3.5 w-3.5 shrink-0 text-cyan-400/80" />
              )}
              <span className="truncate font-medium">{node.name}</span>
            </button>
            {isOpen && node.children && node.children.length > 0 && (
              <div>{renderNodes(node.children, depth + 1)}</div>
            )}
          </div>
        );
      }

      return (
        <button
          key={node.path}
          type="button"
          onClick={() => openFile(node.path)}
          style={{ paddingLeft: `${depth * 14 + 24}px` }}
          className="flex w-full items-center justify-between gap-2 rounded-lg py-1.5 pr-2 text-left text-xs text-slate-300 hover:bg-slate-800/70 hover:text-cyan-300"
        >
          <span className="flex min-w-0 items-center gap-1.5">
            <FileCode2 className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <span className="truncate font-mono">{node.name}</span>
          </span>
          {typeof node.size === "number" && (
            <span className="shrink-0 font-mono text-[10px] text-slate-500">
              {node.size < 1024
                ? `${node.size} B`
                : `${(node.size / 1024).toFixed(1)} KB`}
            </span>
          )}
        </button>
      );
    });
  }

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <FolderOpen className="h-4 w-4 text-cyan-400" />
          <h2 className="text-sm font-semibold text-slate-100">
            Shared Workspace
          </h2>
        </div>
        {loadingFile && (
          <Loader2 className="h-3.5 w-3.5 animate-spin text-cyan-400" />
        )}
      </div>
      <p className="mt-1 truncate font-mono text-[11px] text-slate-500">
        {workspacePath}
      </p>

      {fileError && (
        <p className="mt-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-xs text-rose-300">
          {fileError}
        </p>
      )}

      <div className="mt-3 max-h-56 overflow-y-auto rounded-xl border border-slate-800/80 bg-slate-950/70 p-1.5">
        {files.length === 0 ? (
          <p className="px-2 py-4 text-center text-xs text-slate-500">
            No files found in workspace yet.
          </p>
        ) : (
          renderNodes(files)
        )}
      </div>

      {preview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
          <div className="flex max-h-[85vh] w-full max-w-3xl flex-col rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
              <div className="min-w-0">
                <p className="truncate font-mono text-sm font-semibold text-slate-100">
                  {preview.path}
                </p>
                <p className="text-xs text-slate-400">
                  {preview.size} bytes
                  {preview.truncated ? " (truncated to first 200 KB)" : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreview(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-slate-100"
                aria-label="Close file preview"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <pre className="flex-1 overflow-auto p-4 font-mono text-xs leading-relaxed text-slate-200">
              {preview.content}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
