"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Button } from "./button";
import { Textarea } from "./inputs";

export function MarkdownEditor({ value, ...props }: React.ComponentProps<typeof Textarea> & { value: string }) {
  const [preview, setPreview] = useState(false);
  return <div className="flex min-w-0 flex-col gap-2">
    <div className="flex items-center justify-between gap-4"><span className="text-xs text-muted-foreground">Markdown supported</span><Button variant="secondary" size="sm" aria-pressed={preview} onClick={() => setPreview(current => !current)}>{preview ? "Continue editing" : "Preview"}</Button></div>
    <div hidden={preview}><Textarea {...props} value={value} /></div>
    {preview ? <div className="admin-markdown min-h-40 min-w-0 overflow-x-auto rounded-control border border-border p-4 text-sm leading-6"><ReactMarkdown remarkPlugins={[remarkGfm]} skipHtml components={{ a: ({ href, children }) => <a href={href} target="_blank" rel="noopener noreferrer">{children}</a> }}>{value || "Nothing to preview yet."}</ReactMarkdown></div> : null}
  </div>;
}
