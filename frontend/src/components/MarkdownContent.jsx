
import ReactMarkdown from "react-markdown";

function MarkdownContent({ children }) {
    const content =
        typeof children === "string" ? children : "";

    return (
        <div className="wrap-break-word">
            <ReactMarkdown
                components={{
                    p: ({ children }) => (
                        <p className="mb-3 last:mb-0 leading-relaxed text-slate-200">
                            {children}
                        </p>
                    ),

                    strong: ({ children }) => (
                        <strong className="font-bold text-white">
                            {children}
                        </strong>
                    ),

                    em: ({ children }) => (
                        <em className="italic">{children}</em>
                    ),

                    h1: ({ children }) => (
                        <h1 className="mb-3 mt-4 text-2xl font-bold text-white">
                            {children}
                        </h1>
                    ),

                    h2: ({ children }) => (
                        <h2 className="mb-3 mt-4 text-xl font-bold text-white">
                            {children}
                        </h2>
                    ),

                    h3: ({ children }) => (
                        <h3 className="mb-2 mt-3 text-lg font-semibold text-white">
                            {children}
                        </h3>
                    ),

                    ul: ({ children }) => (
                        <ul className="mb-3 list-disc space-y-1 pl-6 text-slate-200">
                            {children}
                        </ul>
                    ),

                    ol: ({ children }) => (
                        <ol className="mb-3 list-decimal space-y-1 pl-6 text-slate-200">
                            {children}
                        </ol>
                    ),

                    li: ({ children }) => (
                        <li className="pl-1">{children}</li>
                    ),

                    pre: ({ children }) => (
                        <pre className="my-4 max-w-full overflow-x-auto rounded-xl border border-slate-700 bg-slate-950 p-4 text-sm leading-relaxed">
                            {children}
                        </pre>
                    ),

                    code: ({ className, children }) => (
                        <code
                            className={
                                className
                                    ? `${className} font-mono text-slate-100`
                                    : "rounded bg-slate-900 px-1 py-0.5 font-mono text-sm text-violet-300"
                            }
                        >
                            {children}
                        </code>
                    ),

                    blockquote: ({ children }) => (
                        <blockquote className="my-3 border-l-4 border-blue-500 pl-4 text-slate-300">
                            {children}
                        </blockquote>
                    )
                }}
            >
                {content}
            </ReactMarkdown>
        </div>
    );
}

export default MarkdownContent;