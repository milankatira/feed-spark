'use client';

import React, { useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/cjs/styles/prism';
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
            <CodeBlock
              language={match[1]}
              value={String(children).replace(/\n$/, '')}
            />
          ) : (
            <code className='rounded px-1 py-0.5 text-sm'>{children}</code>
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
  const [status, setStatus] = useState<'idle' | 'copied' | 'failed'>('idle');
  const resetTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(resetTimer.current), []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setStatus('copied');
    } catch (error) {
      console.error('Failed to copy code:', error);
      setStatus('failed');
    }
    clearTimeout(resetTimer.current);
    resetTimer.current = setTimeout(() => setStatus('idle'), 2000);
  };

  return (
    <div className='rounded-lg bg-[#282c34] p-4'>
      <div className='mb-3 flex items-center justify-between gap-4'>
        <span className='font-mono text-xs text-gray-300'>{language}</span>
        <div className='flex items-center gap-2'>
          <span role='status' className='text-xs text-gray-200'>
            {status === 'copied' && 'Copied'}
            {status === 'failed' && 'Copy failed. Select the code instead.'}
          </span>
          <button
            type='button'
            onClick={handleCopy}
            aria-label='Copy code'
            title='Copy code'
            className='flex size-9 shrink-0 items-center justify-center rounded-md bg-gray-700 text-white transition-colors hover:bg-gray-600 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-white'
          >
            {status === 'copied' ? (
              <Check className='size-4 text-green-400' aria-hidden='true' />
            ) : (
              <Copy className='size-4' aria-hidden='true' />
            )}
          </button>
        </div>
      </div>

      <SyntaxHighlighter
        language={language}
        style={oneDark}
        customStyle={{
          margin: 0,
          padding: '0rem',
          background: 'transparent',
          fontSize: '0.875rem',
          borderRadius: '0.375rem',
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
        }}
        wrapLines={true}
        wrapLongLines={true}
        lineNumberStyle={{
          minWidth: '2.5em',
          paddingRight: '0em',
          color: '#4B5563',
          userSelect: 'none',
        }}
        PreTag='div'
      >
        {value}
      </SyntaxHighlighter>
    </div>
  );
};

export default MarkdownRenderer;
