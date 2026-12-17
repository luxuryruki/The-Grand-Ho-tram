import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

/**
 * 가이드 본문(마크다운) 표시. 원본 HTML은 해석하지 않아 안전합니다.
 * 본문의 "#" 제목은 페이지 제목(h1)과 겹치지 않도록 h2로 보여 줍니다.
 */
export function GuideMarkdown({ body }: { body: string }) {
  return (
    <div className="break-keep text-base leading-8 text-fg-muted">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => <h2 className="mb-4 mt-12 text-2xl font-semibold text-fg">{children}</h2>,
          h2: ({ children }) => <h2 className="mb-4 mt-12 text-2xl font-semibold text-fg">{children}</h2>,
          h3: ({ children }) => <h3 className="mb-3 mt-8 text-xl font-semibold text-fg">{children}</h3>,
          h4: ({ children }) => <h4 className="mb-2 mt-6 text-lg font-semibold text-fg">{children}</h4>,
          p: ({ children }) => <p className="my-5">{children}</p>,
          strong: ({ children }) => <strong className="font-semibold text-fg">{children}</strong>,
          ul: ({ children }) => <ul className="my-5 list-disc space-y-1.5 pl-6">{children}</ul>,
          ol: ({ children }) => <ol className="my-5 list-decimal space-y-1.5 pl-6">{children}</ol>,
          blockquote: ({ children }) => (
            <blockquote className="my-6 border-l-2 border-accent bg-bg-elevated px-5 py-1">{children}</blockquote>
          ),
          hr: () => <hr className="my-10 border-border" />,
          a: ({ href, children }) => {
            const external = /^https?:\/\//.test(href ?? "");
            return (
              <a
                href={href}
                className="text-accent underline underline-offset-4 hover:text-accent-soft"
                {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              >
                {children}
              </a>
            );
          },
          img: ({ src, alt }) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={typeof src === "string" ? src : undefined}
              alt={alt ?? ""}
              loading="lazy"
              className="mx-auto my-6 block h-auto max-w-full rounded-2xl"
            />
          ),
          table: ({ children }) => (
            <div className="my-6 overflow-x-auto rounded-xl border border-border">
              <table className="w-full min-w-[480px] text-left text-sm">{children}</table>
            </div>
          ),
          th: ({ children }) => <th className="border-b border-border bg-bg-elevated px-4 py-2.5 text-fg">{children}</th>,
          td: ({ children }) => <td className="border-b border-border px-4 py-2.5">{children}</td>,
        }}
      >
        {body}
      </ReactMarkdown>
    </div>
  );
}
