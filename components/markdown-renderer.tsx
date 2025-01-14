'use client';

import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { atomDark } from 'react-syntax-highlighter/dist/cjs/styles/prism';
import { Copy, Check } from 'lucide-react';
import rehypeRaw from 'rehype-raw';

interface MarkdownRendererProps {
    content: string;
}

const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content }) => {
    return (
        <ReactMarkdown
            rehypePlugins={[rehypeRaw]}
            components={{
                // eslint-disable-next-line @typescript-eslint/ban-ts-comment
                // @ts-expect-errors
                code({ inline, className, children }) {
                    const match = /language-(\w+)/.exec(className || '');
                    return !inline && match ? (
                        <CodeBlock language={match[1]} value={String(children).replace(/\n$/, '')} />
                    ) : (
                        <code className="bg-gray-200 rounded px-1 py-0.5 text-sm">
                            {children}
                        </code>
                    );
                },
            }}
        >
            {content}
        </ReactMarkdown>
    );
};

interface CodeBlockProps {
    language: string;
    value: string;
}

const CodeBlock: React.FC<CodeBlockProps> = ({ language, value }) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(value);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (error) {
            console.error('Failed to copy code:', error);
        }
    };

    return (
        <div className="relative group my-4 p-4 rounded-lg"
            style={{
                backgroundColor: "rgba(255,255,255,0.1)",
            }}
        >
            <button
                onClick={handleCopy}
                className="absolute top-2 right-2 opacity-100 text-white p-1 rounded-md bg-gray-600 transition-all"
                title="Copy to clipboard"
            >
                {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
            </button>

            <SyntaxHighlighter
                language={language}
                style={atomDark}
                customStyle={{
                    margin: 0,
                    padding: 0,
                    background: "transparent",
                    fontSize: "0.875rem", // text-sm equivalent
                }}
                wrapLines={true}
                showLineNumbers={false}
                lineProps={() => ({
                    style: {
                        display: "block",
                        width: "100%",
                    },
                })}
                PreTag="div"
            >
                {value}
            </SyntaxHighlighter>
        </div>
    );
};

export default MarkdownRenderer;
