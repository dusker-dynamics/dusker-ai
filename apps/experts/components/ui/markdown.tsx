import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "@/lib/utils";

/** Untrusted opportunity content: no raw HTML or unsafe URL protocols. */
export function Markdown({
  children,
  className,
}: {
  children: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "markdown min-w-0 text-base leading-7 text-foreground",
        className,
      )}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        skipHtml
        components={{
          h1: ({ children }) => (
            <h3 className="markdown-heading text-xl">{children}</h3>
          ),
          h2: ({ children }) => (
            <h3 className="markdown-heading text-xl">{children}</h3>
          ),
          h3: ({ children }) => (
            <h4 className="markdown-heading text-lg">{children}</h4>
          ),
          h4: ({ children }) => (
            <h5 className="markdown-heading text-base">{children}</h5>
          ),
          h5: ({ children }) => (
            <h6 className="markdown-heading text-base">{children}</h6>
          ),
          h6: ({ children }) => (
            <h6 className="markdown-heading text-base">{children}</h6>
          ),
          a: ({ href, children }) => (
            <a
              href={href}
              className="break-words underline decoration-border-strong underline-offset-4 hover:decoration-foreground"
              {...(href && /^https?:\/\//i.test(href)
                ? { target: "_blank", rel: "noopener noreferrer" }
                : {})}
            >
              {children}
            </a>
          ),
          table: ({ children }) => (
            <div
              role="region"
              aria-label="Content table"
              tabIndex={0}
              className="my-6 max-w-full overflow-x-auto rounded-control border border-border"
            >
              <table>{children}</table>
            </div>
          ),
          pre: ({ children }) => (
            <pre
              tabIndex={0}
              className="my-6 max-w-full overflow-x-auto rounded-control border border-border bg-surface p-4 text-sm leading-6"
            >
              {children}
            </pre>
          ),
          img: ({ src, alt }) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={src}
              alt={alt ?? ""}
              loading="lazy"
              className="my-6 h-auto max-w-full rounded-control"
            />
          ),
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
